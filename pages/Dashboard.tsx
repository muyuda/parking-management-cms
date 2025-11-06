import React, { useState, useMemo } from 'react';
import { ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import DashboardCard from '../components/DashboardCard';
import { CarIcon, UserGroupIcon, DollarIcon, UsersIcon } from '../components/icons/Icons';
import { mockParkingActivity, mockMembers, mockCards } from '../data/analyticsMockData';
import type { Card, ParkingActivity, Member } from '../types';

// Helper to format date to YYYY-MM-DD for input[type=date]
const formatDateForInput = (date: Date): string => {
    return date.toISOString().split('T')[0];
};

const Dashboard: React.FC = () => {
    // Default date range to the current month
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const [dateRange, setDateRange] = useState<{ start: Date; end: Date }>({
        start: startOfMonth,
        end: today,
    });
    
    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const newDate = new Date(`${value}T00:00:00`);
        
        setDateRange(prev => {
            const newRange = { ...prev, [name]: newDate };
            if (name === 'start' && newDate > newRange.end) {
                newRange.end = newDate;
            }
            if (name === 'end' && newDate < newRange.start) {
                newRange.start = newDate;
            }
            return newRange;
        });
    };

    const isWithinRange = (dateStr: string | null, start: Date, end: Date) => {
        if (!dateStr) return false;
        const date = new Date(dateStr);
        const endOfDay = new Date(end);
        endOfDay.setHours(23, 59, 59, 999);
        return date >= start && date <= endOfDay;
    }

    const { filteredStats, previousPeriodStats } = useMemo(() => {
        const endOfDay = new Date(dateRange.end);
        endOfDay.setHours(23, 59, 59, 999);

        // Current period
        const parkingInRange = mockParkingActivity.filter(p => isWithinRange(p.checkIn, dateRange.start, endOfDay));
        const membersInRange = mockMembers.filter(m => isWithinRange(m.startDate, dateRange.start, endOfDay));
        
        const totalParking = parkingInRange.length;
        const totalRevenue = mockParkingActivity
            .filter(p => p.status === 'Completed' && isWithinRange(p.checkOut, dateRange.start, endOfDay))
            .reduce((sum, p) => sum + p.paidAmount, 0);
        
        const activeMembers = mockMembers.filter(m => m.status === 'Active').length;
        const newMembers = membersInRange.length;

        // Previous period for comparison
        const diff = dateRange.end.getTime() - dateRange.start.getTime();
        const prevStart = new Date(dateRange.start.getTime() - diff - 1);
        const prevEnd = new Date(dateRange.start.getTime() - 1);
       
        const prevParkingInRange = mockParkingActivity.filter(p => isWithinRange(p.checkIn, prevStart, prevEnd));
        const prevMembersInRange = mockMembers.filter(m => isWithinRange(m.startDate, prevStart, prevEnd));

        const prevTotalParking = prevParkingInRange.length;
        const prevTotalRevenue = mockParkingActivity
            .filter(p => p.status === 'Completed' && isWithinRange(p.checkOut, prevStart, prevEnd))
            .reduce((sum, p) => sum + p.paidAmount, 0);
        const prevNewMembers = prevMembersInRange.length;
        
        return {
            filteredStats: { totalParking, totalRevenue, activeMembers, newMembers },
            previousPeriodStats: { prevTotalParking, prevTotalRevenue, prevNewMembers }
        };
    }, [dateRange]);
    
    const getChange = (current: number, previous: number): { change: string, changeType?: 'increase' | 'decrease' } => {
        if (previous === 0) {
            return { change: current > 0 ? 'New activity' : 'vs 0', changeType: current > 0 ? 'increase' : undefined };
        }
        const percentage = ((current - previous) / previous) * 100;
        if (Math.abs(percentage) < 0.1) {
            return { change: 'vs prev. period' };
        }
        return {
            change: `${percentage >= 0 ? '+' : ''}${percentage.toFixed(1)}% vs prev. period`,
            changeType: percentage >= 0 ? 'increase' : 'decrease'
        };
    };

    const parkingChange = getChange(filteredStats.totalParking, previousPeriodStats.prevTotalParking);
    const revenueChange = getChange(filteredStats.totalRevenue, previousPeriodStats.prevTotalRevenue);
    const newMembersChange = getChange(filteredStats.newMembers, previousPeriodStats.prevNewMembers);

    const cardStatusData = useMemo(() => {
        const statusCounts = mockCards.reduce((acc, card) => {
            acc[card.status] = (acc[card.status] || 0) + 1;
            return acc;
        }, {} as Record<Card['status'], number>);

        return Object.entries(statusCounts).map(([name, value]) => ({ name, value }));
    }, []);
    
    const parkingActivityChartData = useMemo(() => {
        const parkingInRange = mockParkingActivity.filter(p => isWithinRange(p.checkIn, dateRange.start, dateRange.end));
        const completedInRange = mockParkingActivity.filter(p => p.status === 'Completed' && isWithinRange(p.checkOut, dateRange.start, dateRange.end));
        
        const diffTime = Math.abs(dateRange.end.getTime() - dateRange.start.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    
        let groupedData: Record<string, { vehicles: number; revenue: number }> = {};
        let keyFn: (date: Date) => string;
        let nameFn: (key: string) => string;
        let sorter: (a: { name: string }, b: { name: string }) => number = (a, b) => new Date(a.name).getTime() - new Date(b.name).getTime();
    
        const baseChartEntry = { vehicles: 0, revenue: 0 };
    
        if (diffDays <= 2) {
            keyFn = (date) => `${String(date.getHours()).padStart(2, '0')}:00`;
            nameFn = (key) => key;
            sorter = (a, b) => a.name.localeCompare(b.name);
            groupedData = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`).reduce((acc, hour) => {
                acc[hour] = { ...baseChartEntry };
                return acc;
            }, {} as Record<string, { vehicles: number; revenue: number }>);
        } else if (diffDays <= 62) {
            keyFn = (date) => date.toLocaleDateString('en-CA');
            nameFn = (key) => new Date(key).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
        } else {
            keyFn = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            nameFn = (key) => new Date(`${key}-01`).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
        }
    
        parkingInRange.forEach(p => {
            const key = keyFn(new Date(p.checkIn));
            if (!groupedData[key]) groupedData[key] = { ...baseChartEntry };
            groupedData[key].vehicles++;
        });
    
        completedInRange.forEach(p => {
            const key = keyFn(new Date(p.checkOut!));
            if (!groupedData[key]) groupedData[key] = { ...baseChartEntry };
            groupedData[key].revenue += p.paidAmount;
        });
        
        return Object.entries(groupedData).map(([key, value]) => ({ name: nameFn(key), ...value })).sort(sorter);
    }, [dateRange]);

    const parkingTypeData = useMemo(() => {
        const parkingInRange = mockParkingActivity.filter(p => isWithinRange(p.checkIn, dateRange.start, dateRange.end));
        const counts = parkingInRange.reduce((acc, p) => {
            acc[p.parkingType] = (acc[p.parkingType] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);
        return Object.entries(counts).map(([name, value]) => ({ name, value }));
    }, [dateRange]);

    const membershipTypeData = useMemo(() => {
        const counts = mockMembers.reduce((acc, m) => {
            acc[m.membershipType] = (acc[m.membershipType] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);
        return Object.entries(counts).map(([name, value]) => ({ name, value }));
    }, []);

    const recentActivity = useMemo(() => {
        return [...mockParkingActivity]
            .sort((a, b) => new Date(b.checkIn).getTime() - new Date(a.checkIn).getTime())
            .slice(0, 5);
    }, []);

    const CARD_STATUS_COLORS: Record<string, string> = { 'Active': '#22C55E', 'Inactive': '#64748B', 'Unretrieved': '#0EA5E9', 'Expired': '#EF4444', 'Missing': '#EAB308', 'Broken / Scraps': '#A1A1AA', 'Wrong Inputs': '#A855F7' };
    const PARKING_TYPE_COLORS: Record<string, string> = { 'Regular': '#3B82F6', 'Member': '#4A55A2' };
    const MEMBERSHIP_TYPE_COLORS: Record<string, string> = { 'Paid': '#6366F1', 'Employee': '#F59E0B', 'Patient Related': '#EC4899', 'Temporary': '#14B8A6' };

    return (
        <div className="space-y-8">
            <div className="flex flex-wrap items-center gap-4 bg-white border border-medium p-4 rounded-xl shadow-lg">
                <h3 className="text-lg font-semibold text-primary">Select Date Range:</h3>
                <div className="flex items-center space-x-2"><label htmlFor="start" className="text-sm font-medium text-light">From:</label><input type="date" name="start" id="start" value={formatDateForInput(dateRange.start)} onChange={handleDateChange} className="px-3 py-2 text-primary bg-input-bg border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"/></div>
                <div className="flex items-center space-x-2"><label htmlFor="end" className="text-sm font-medium text-light">To:</label><input type="date" name="end" id="end" value={formatDateForInput(dateRange.end)} onChange={handleDateChange} className="px-3 py-2 text-primary bg-input-bg border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"/></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <DashboardCard title="Total Parking" value={filteredStats.totalParking.toLocaleString()} icon={<CarIcon className="w-8 h-8"/>} change={parkingChange.change} changeType={parkingChange.changeType} />
                <DashboardCard title="Total Revenue" value={`Rp ${filteredStats.totalRevenue.toLocaleString()}`} icon={<DollarIcon className="w-8 h-8" />} change={revenueChange.change} changeType={revenueChange.changeType} />
                <DashboardCard title="Active Members" value={filteredStats.activeMembers.toLocaleString()} icon={<UserGroupIcon className="w-8 h-8" />} change="Total active members" />
                <DashboardCard title="New Members" value={filteredStats.newMembers.toLocaleString()} icon={<UsersIcon className="w-8 h-8" />} change={newMembersChange.change} changeType={newMembersChange.changeType} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                <div className="lg:col-span-3 bg-white border border-medium p-6 rounded-2xl shadow-lg">
                    <h3 className="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-accent to-primary mb-4">Parking Activity & Revenue</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <ComposedChart data={parkingActivityChartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                            <XAxis dataKey="name" stroke="#475569" tick={{ fontSize: 12 }} />
                            <YAxis yAxisId="left" stroke="#4A55A2" label={{ value: 'Vehicles', angle: -90, position: 'insideLeft', fill: '#4A55A2' }} />
                            <YAxis yAxisId="right" orientation="right" stroke="#818CF8" label={{ value: 'Revenue (Rp)', angle: -90, position: 'insideRight', fill: '#818CF8' }} />
                            <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0' }} formatter={(value, name) => name === 'revenue' ? `Rp ${Number(value).toLocaleString()}` : value} />
                            <Legend />
                            <Bar yAxisId="left" dataKey="vehicles" fill="#4A55A2" name="Vehicles" />
                            <Line yAxisId="right" type="monotone" dataKey="revenue" stroke="#818CF8" name="Revenue" strokeWidth={2} dot={{ r: 4 }} />
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>

                <div className="lg:col-span-2 bg-white border border-medium p-6 rounded-2xl shadow-lg">
                    <h3 className="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-accent to-primary mb-4">Cards Summary by Status</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        {/* Fix: The `percent` prop from recharts can be undefined. Coalesce to 0 to prevent type errors in arithmetic operations. */}
                        <PieChart><Pie data={cardStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} fill="#8884d8" labelLine={false} label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}>{cardStatusData.map((entry) => <Cell key={`cell-${entry.name}`} fill={CARD_STATUS_COLORS[entry.name] || '#8884d8'} />)}</Pie><Tooltip contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0' }} /><Legend /></PieChart>
                    </ResponsiveContainer>
                </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white border border-medium p-6 rounded-2xl shadow-lg">
                    <h3 className="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-accent to-primary mb-4">Parking Type Distribution</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart><Pie data={parkingTypeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} fill="#8884d8">{parkingTypeData.map((entry) => <Cell key={`cell-${entry.name}`} fill={PARKING_TYPE_COLORS[entry.name] || '#8884d8'} />)}</Pie><Tooltip contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0' }} /><Legend /></PieChart>
                    </ResponsiveContainer>
                </div>
                <div className="bg-white border border-medium p-6 rounded-2xl shadow-lg">
                    <h3 className="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-accent to-primary mb-4">Membership Type Distribution</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart><Pie data={membershipTypeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} fill="#8884d8">{membershipTypeData.map((entry) => <Cell key={`cell-${entry.name}`} fill={MEMBERSHIP_TYPE_COLORS[entry.name] || '#8884d8'} />)}</Pie><Tooltip contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0' }} /><Legend /></PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="bg-white border border-medium p-6 rounded-2xl shadow-lg">
                <h3 className="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-accent to-primary mb-4">Recent Parking Activity</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-slate-600">
                        <thead className="text-xs text-primary uppercase bg-transparent">
                            <tr>
                                <th scope="col" className="px-6 py-3 font-semibold">Record ID</th>
                                <th scope="col" className="px-6 py-3 font-semibold">Check-in Time</th>
                                <th scope="col" className="px-6 py-3 font-semibold">Parking Type</th>
                                <th scope="col" className="px-6 py-3 font-semibold">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentActivity.map(activity => (
                                <tr key={activity.id} className="border-b border-medium hover:bg-slate-50 last:border-0">
                                    <td className="px-6 py-4 font-medium text-primary">{activity.id}</td>
                                    <td className="px-6 py-4">{activity.checkIn}</td>
                                    <td className="px-6 py-4">{activity.parkingType}</td>
                                    <td className="px-6 py-4"><span className={`px-2 py-1 text-xs font-semibold rounded-full ${activity.status === 'Parked' ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'}`}>{activity.status}</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;