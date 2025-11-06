import React, { useState, useEffect, useMemo } from 'react';
import type { ParkingActivity } from '../types';
import { mockParkingActivity, mockFeeSetups } from '../data/mockData';
import { ArrowUpCircleIcon, ArrowDownCircleIcon, EditIcon } from '../components/icons/Icons';
import { FuturisticCircleBgLightIcon } from '../components/icons/Icons';

const formatDateTime = (date: Date): string => {
    return date.toISOString().replace('T', ' ').substring(0, 16);
};

// This small component isolates the frequent re-rendering to just the clock display,
// preventing the entire LiveConsole component from updating every second.
const CurrentTimeClock: React.FC = () => {
    const [time, setTime] = useState(new Date());
    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);
    return <>{time.toLocaleTimeString()}</>;
};

// Helper components moved outside the main LiveConsole component
// to prevent them from being re-created on every render. This fixes the
// input blinking and focus loss issue.
const Card: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => (
    <div className={`bg-white/80 backdrop-blur-sm border border-medium rounded-2xl shadow-lg p-6 ${className}`}>
        {children}
    </div>
);

const StatDisplay: React.FC<{ label: string; value: string | number; className?: string }> = ({ label, value, className }) => (
    <div className="text-center">
        <p className="text-light text-md font-medium">{label}</p>
        <p className={`text-5xl font-bold text-primary mt-1 ${className}`}>{value}</p>
    </div>
);


const LiveConsole: React.FC = () => {
    const [liveParkingData, setLiveParkingData] = useState<ParkingActivity[]>(mockParkingActivity);
    const [totalCapacity, setTotalCapacity] = useState(200);
    const [isEditingCapacity, setIsEditingCapacity] = useState(false);
    const [tempCapacity, setTempCapacity] = useState(String(totalCapacity));

    // ACTION CONSOLE STATE
    const [activeTab, setActiveTab] = useState<'checkin' | 'checkout'>('checkin');
    const [checkInType, setCheckInType] = useState<'Regular' | 'Member'>('Regular');
    const [memberCardId, setMemberCardId] = useState('');
    const [checkOutId, setCheckOutId] = useState('');
    const [checkOutRecord, setCheckOutRecord] = useState<ParkingActivity | null>(null);
    const [checkOutFee, setCheckOutFee] = useState(0);

    // NOTE: Automatic data simulation is paused to prevent interference with manual console operations.
    // This addresses the issue of input fields resetting during typing.
    /*
    useEffect(() => {
        const interval = setInterval(() => {
            setLiveParkingData(prevData => {
                const parkedVehicles = prevData.filter(p => p.status === 'Parked');
                // Randomly decide to check-in or check-out
                if (Math.random() > 0.6 && parkedVehicles.length > 0) { // Check-out
                    const vehicleToCheckOut = parkedVehicles[Math.floor(Math.random() * parkedVehicles.length)];
                    return prevData.map(p => p.id === vehicleToCheckOut.id ? { ...p, status: 'Completed', checkOut: formatDateTime(new Date()), paidAmount: p.fee } : p);
                } else { // Check-in
                    const newId = `PA${Date.now().toString().slice(-4)}`;
                    const newEntry: ParkingActivity = {
                        id: newId,
                        parkingType: 'Regular',
                        entryType: 'Print Ticket',
                        checkIn: formatDateTime(new Date()),
                        checkOut: null,
                        duration: '...',
                        fee: 0,
                        status: 'Parked',
                        paymentType: 'Cash',
                        paidAmount: 0,
                    };
                    return [newEntry, ...prevData];
                }
            });
        }, 8000); // Every 8 seconds
        return () => clearInterval(interval);
    }, []);
    */

    const currentlyParked = useMemo(() => liveParkingData.filter(p => p.status === 'Parked'), [liveParkingData]);
    const recentActivity = useMemo(() => {
        return [...liveParkingData]
            .sort((a, b) => {
                const timeA = new Date(a.checkOut || a.checkIn).getTime();
                const timeB = new Date(b.checkOut || b.checkIn).getTime();
                return timeB - timeA;
            })
            .slice(0, 15);
    }, [liveParkingData]);
    
    // Check-out logic
    useEffect(() => {
        if (checkOutId) {
            const record = currentlyParked.find(p => p.id.toLowerCase() === checkOutId.toLowerCase());
            if (record) {
                setCheckOutRecord(record);
                const feeConfig = mockFeeSetups.find(f => f.parkingType === record.parkingType);
                if (record.parkingType === 'Regular' && feeConfig) {
                    const start = new Date(record.checkIn);
                    const end = new Date();
                    const diffMs = end.getTime() - start.getTime();
                    const diffHours = diffMs / (1000 * 60 * 60);
                    const calculatedFee = Math.ceil(diffHours) * feeConfig.feePerHour;
                    setCheckOutFee(calculatedFee);
                } else {
                    setCheckOutFee(0);
                }
            } else {
                setCheckOutRecord(null);
                setCheckOutFee(0);
            }
        } else {
            setCheckOutRecord(null);
            setCheckOutFee(0);
        }
    }, [checkOutId, currentlyParked]);

    const handleCheckIn = () => {
        const newEntry: ParkingActivity = {
            id: `PA-MAN-${Date.now().toString().slice(-4)}`,
            parkingType: checkInType,
            entryType: checkInType === 'Member' ? 'Members Card' : 'Print Ticket',
            checkIn: formatDateTime(new Date()),
            checkOut: null,
            duration: '...',
            fee: 0,
            status: 'Parked',
            paymentType: checkInType === 'Member' ? 'Members Card' : 'Cash',
            paidAmount: 0,
            membersCardId: checkInType === 'Member' ? memberCardId : undefined,
            remarks: 'Manual Check-in by Operator'
        };
        setLiveParkingData(prev => [newEntry, ...prev]);
        setMemberCardId('');
        alert(`Vehicle checked in with ID: ${newEntry.id}`);
    };

    const handleCheckOut = () => {
        if (!checkOutRecord) {
            alert('Invalid Parking Record ID.');
            return;
        }
        setLiveParkingData(prev => prev.map(p =>
            p.id === checkOutRecord.id
                ? { ...p, status: 'Completed', checkOut: formatDateTime(new Date()), paidAmount: checkOutFee, remarks: 'Manual Check-out by Operator' }
                : p
        ));
        alert(`Vehicle ${checkOutRecord.id} checked out. Fee collected: Rp ${checkOutFee.toLocaleString()}`);
        setCheckOutId('');
        setCheckOutRecord(null);
        setCheckOutFee(0);
    };

    const handleEditCapacity = () => {
        setTempCapacity(String(totalCapacity));
        setIsEditingCapacity(true);
    };

    const handleSaveCapacity = () => {
        const newCapacity = parseInt(tempCapacity, 10);
        if (!isNaN(newCapacity) && newCapacity >= currentlyParked.length) {
            setTotalCapacity(newCapacity);
            setIsEditingCapacity(false);
        } else {
            alert(`Capacity must be a valid number and cannot be less than the number of currently parked vehicles (${currentlyParked.length}).`);
        }
    };

    
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full">
            {/* Column 1: Action Console */}
            <Card className="lg:col-span-1 flex flex-col">
                <h3 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-accent to-primary mb-4">Action Console</h3>
                <div className="flex border-b border-medium">
                    <button onClick={() => setActiveTab('checkin')} className={`flex-1 py-2 font-semibold ${activeTab === 'checkin' ? 'text-primary border-b-2 border-primary' : 'text-light'}`}>Check-in</button>
                    <button onClick={() => setActiveTab('checkout')} className={`flex-1 py-2 font-semibold ${activeTab === 'checkout' ? 'text-primary border-b-2 border-primary' : 'text-light'}`}>Check-out</button>
                </div>
                <div className="flex-1 pt-4">
                    {activeTab === 'checkin' && (
                        <div className="space-y-4 animate-fade-in-down">
                            <div><label className="block text-sm font-bold mb-2 text-primary">Parking Type</label><select value={checkInType} onChange={e => setCheckInType(e.target.value as any)} className="w-full px-3 py-2 text-primary bg-input-bg border border-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"><option value="Regular">Regular</option><option value="Member">Member</option></select></div>
                            {checkInType === 'Member' && (
                                <div><label className="block text-sm font-bold mb-2 text-primary">Member's Card ID</label><input type="text" placeholder="Scan or enter card ID" value={memberCardId} onChange={e => setMemberCardId(e.target.value)} className="w-full px-3 py-2 text-primary bg-input-bg border border-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-accent" /></div>
                            )}
                            <button onClick={handleCheckIn} className="w-full bg-gradient-to-r from-accent to-primary text-white font-bold py-3 px-4 rounded-lg hover:from-accent-hover hover:to-accent transition-all duration-200 shadow-lg hover:shadow-indigo-300/50 mt-4">Check-in Vehicle</button>
                        </div>
                    )}
                    {activeTab === 'checkout' && (
                        <div className="space-y-4 animate-fade-in-down">
                            <div><label className="block text-sm font-bold mb-2 text-primary">Parking Record ID</label><input type="text" placeholder="Enter ticket or record ID" value={checkOutId} onChange={e => setCheckOutId(e.target.value)} className="w-full px-3 py-2 text-primary bg-input-bg border border-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-accent" /></div>
                            {checkOutRecord && (
                                <div className="bg-slate-50 p-4 rounded-lg border border-medium space-y-2">
                                    <p><span className="font-semibold">Checked-in:</span> {new Date(checkOutRecord.checkIn).toLocaleTimeString()}</p>
                                    <p><span className="font-semibold">Type:</span> {checkOutRecord.parkingType}</p>
                                    <p className="text-xl font-bold"><span className="font-semibold">Fee to Collect:</span> Rp {checkOutFee.toLocaleString()}</p>
                                </div>
                            )}
                            <button onClick={handleCheckOut} disabled={!checkOutRecord} className="w-full bg-gradient-to-r from-green-500 to-green-400 text-white font-bold py-3 px-4 rounded-lg hover:from-green-600 hover:to-green-500 transition-all duration-200 shadow-lg hover:shadow-green-300/50 mt-4 disabled:bg-slate-300 disabled:shadow-none">Check-out & Collect</button>
                        </div>
                    )}
                </div>
            </Card>

            {/* Column 2: Live Activity Feed */}
            <Card className="lg:col-span-1 flex flex-col">
                <div className="flex items-center mb-4">
                    <h3 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-accent to-primary">Live Activity Feed</h3>
                    <div className="flex items-center ml-auto">
                        <span className="relative flex h-3 w-3"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span></span>
                        <span className="ml-2 text-sm font-semibold text-red-600">LIVE</span>
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto -mr-3 pr-2">
                    <ul className="space-y-3">
                        {recentActivity.map(activity => {
                            const isCheckIn = activity.status === 'Parked' && !activity.checkOut;
                            const eventTime = activity.checkOut || activity.checkIn;
                            return (
                                <li key={`${activity.id}-${activity.status}`} className="flex items-center animate-fade-in-down">
                                    {isCheckIn ? <ArrowUpCircleIcon className="w-8 h-8 text-green-500 flex-shrink-0" /> : <ArrowDownCircleIcon className="w-8 h-8 text-red-500 flex-shrink-0" />}
                                    <div className="ml-3">
                                        <p className="font-semibold text-primary text-sm">{activity.id} - {activity.parkingType}</p>
                                        <p className="text-xs text-light">{isCheckIn ? 'Checked In' : 'Checked Out'} at {new Date(eventTime).toLocaleTimeString()}</p>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </Card>

            {/* Column 3: Parking Status */}
            <Card className="lg:col-span-1 flex flex-col justify-between space-y-6">
                <h3 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-accent to-primary text-center">Parking Status</h3>
                
                <StatDisplay label="Currently Parked" value={currentlyParked.length} />
                <StatDisplay label="Available Spots" value={totalCapacity - currentlyParked.length} className="text-green-600" />
                
                {isEditingCapacity ? (
                    <div className="text-center animate-fade-in-down">
                        <label className="text-light text-md font-medium">Set Total Capacity</label>
                        <input
                            type="number"
                            value={tempCapacity}
                            onChange={(e) => setTempCapacity(e.target.value)}
                            className="w-full text-center text-5xl font-bold text-primary mt-1 bg-input-bg border border-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                            autoFocus
                        />
                        <div className="flex justify-center space-x-2 mt-2">
                            <button onClick={handleSaveCapacity} className="px-4 py-1 bg-green-500 text-white rounded-md text-sm font-semibold hover:bg-green-600">Save</button>
                            <button onClick={() => setIsEditingCapacity(false)} className="px-4 py-1 bg-slate-200 text-slate-700 rounded-md text-sm font-semibold hover:bg-slate-300">Cancel</button>
                        </div>
                    </div>
                ) : (
                    <div className="text-center group relative">
                         <p className="text-light text-md font-medium">Total Capacity</p>
                        <button onClick={handleEditCapacity} className="absolute top-0 right-0 p-1 text-slate-400 hover:text-primary opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity" aria-label="Edit total capacity">
                            <EditIcon className="w-4 h-4" />
                        </button>
                        <p className="text-5xl font-bold text-primary mt-1">{totalCapacity}</p>
                    </div>
                )}

                <div>
                    <p className="text-center font-semibold text-primary mb-2">Occupancy</p>
                    <div className="w-full bg-slate-200 rounded-full h-4">
                        <div className="bg-gradient-to-r from-accent to-primary h-4 rounded-full" style={{ width: `${(currentlyParked.length / totalCapacity) * 100}%` }}></div>
                    </div>
                     <p className="text-center text-sm font-bold text-primary mt-1">{((currentlyParked.length / totalCapacity) * 100).toFixed(1)}% Full</p>
                </div>
                <p className="text-center text-xs text-light pt-4 border-t border-medium">Last updated: <CurrentTimeClock /></p>
            </Card>
        </div>
    );
};

export default LiveConsole;