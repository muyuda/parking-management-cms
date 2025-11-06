import React, { useState, useMemo, useEffect } from 'react';
import type { ParkingActivity } from '../types';
import { mockParkingActivity, mockFeeSetups } from '../data/mockData';
import DataTable, { SortConfig, ColumnDef } from '../components/DataTable';
import ManagementPage from '../components/ManagementPage';
import { ViewIcon, EditIcon, FuturisticCircleBgIcon, FuturisticCircleBgLightIcon } from '../components/icons/Icons';
import EntityDetailView from '../components/EntityDetailView';

const ParkingEditForm = ({ item, onSave, onCancel }: { item: ParkingActivity, onSave: (item: ParkingActivity) => void, onCancel: () => void }) => {
    const [formState, setFormState] = useState(item);

    useEffect(() => {
        if (formState.checkIn && formState.checkOut && formState.parkingType === 'Regular') {
            const feeConfig = mockFeeSetups.find(f => f.parkingType === formState.parkingType);
            const feePerHour = feeConfig ? feeConfig.feePerHour : 5000;

            const start = new Date(formState.checkIn.replace(' ', 'T'));
            const end = new Date(formState.checkOut.replace(' ', 'T'));

            if (end > start) {
                const diffMs = end.getTime() - start.getTime();
                const diffHours = diffMs / (1000 * 60 * 60);
                const newFee = Math.ceil(diffHours) * feePerHour;
                
                setFormState(prev => ({ ...prev, fee: newFee, paidAmount: newFee }));
            } else {
                setFormState(prev => ({ ...prev, fee: 0, paidAmount: 0 }));
            }
        } else if (formState.parkingType === 'Member') {
             setFormState(prev => ({ ...prev, fee: 0, paidAmount: 0 }));
        }
    }, [formState.checkIn, formState.checkOut, formState.parkingType]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        
        let finalValue: string | number = value;
        if (type === 'datetime-local' && value) {
            finalValue = value.replace('T', ' ');
        }
        if (type === 'number') {
            finalValue = parseInt(value, 10) || 0;
        }

        setFormState(prev => ({ ...prev, [name]: finalValue }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formState);
    };
    
    const formatForInput = (dateStr: string | null) => dateStr ? dateStr.replace(' ', 'T') : '';

    const inputClasses = "w-full px-4 py-3 text-primary bg-input-bg border border-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition-all duration-300";
    const labelClasses = "block text-primary text-sm font-bold mb-2";
    const sectionTitleClasses = "text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-accent-hover to-accent pb-2 border-b-2 border-medium/80";

    return (
        <div className="relative bg-white p-8 rounded-3xl shadow-2xl border border-medium overflow-hidden animate-fade-in">
            <FuturisticCircleBgLightIcon className="absolute top-0 left-0 w-full h-full opacity-20 z-0" />
            <div className="relative z-10">
                <h3 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-accent to-primary mb-8">Editing Parking Record: {item.id}</h3>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div>
                            <label className={labelClasses}>Parking Type</label>
                            <select name="parkingType" value={formState.parkingType} onChange={handleChange} className={inputClasses}>
                               <option value="Regular">Regular</option>
                               <option value="Member">Member</option>
                            </select>
                        </div>
                        <div>
                            <label className={labelClasses}>Entry Type</label>
                            <select name="entryType" value={formState.entryType} onChange={handleChange} className={inputClasses}>
                               <option value="Print Ticket">Print Ticket</option>
                               <option value="EMoney">EMoney</option>
                               <option value="Members Card">Members Card</option>
                            </select>
                        </div>
                         {formState.entryType === 'Members Card' && (
                            <div>
                               <label className={labelClasses}>Member's Card ID</label>
                               <input type="text" name="membersCardId" value={formState.membersCardId ?? ''} onChange={handleChange} className={inputClasses} />
                           </div>
                         )}
                        <div>
                            <label className={labelClasses}>Check-in</label>
                            <input type="datetime-local" name="checkIn" value={formatForInput(formState.checkIn)} onChange={handleChange} className={inputClasses} />
                        </div>
                        <div>
                            <label className={labelClasses}>Check-out</label>
                            <input type="datetime-local" name="checkOut" value={formatForInput(formState.checkOut)} onChange={handleChange} className={inputClasses} />
                        </div>
                        <div>
                            <label className={labelClasses}>Status</label>
                            <select name="status" value={formState.status} onChange={handleChange} className={inputClasses}>
                               <option value="Parked">Parked</option>
                               <option value="Completed">Completed</option>
                            </select>
                        </div>
                        <div>
                            <label className={labelClasses}>Payment Type</label>
                            <select name="paymentType" value={formState.paymentType} onChange={handleChange} className={inputClasses}>
                               <option value="Cash">Cash</option>
                               <option value="Emoney">Emoney</option>
                               <option value="Members Card">Members Card</option>
                               <option value="Special Condition">Special Condition</option>
                            </select>
                        </div>
                        <div>
                            <label className={labelClasses}>Fee (Rp)</label>
                            <input type="number" name="fee" value={formState.fee} onChange={handleChange} className={`${inputClasses} bg-slate-100 cursor-not-allowed`} readOnly />
                        </div>
                        <div>
                            <label className={labelClasses}>Paid Amount (Rp)</label>
                            <input type="number" name="paidAmount" value={formState.paidAmount} onChange={handleChange} className={inputClasses} />
                        </div>
                    </div>
                    
                    <div className="pt-4 mt-6">
                        <h4 className={sectionTitleClasses}>CCTV Snapshot</h4>
                        <div className="mt-4">
                            <label className={labelClasses}>Image URL</label>
                            <input
                                type="text"
                                name="plateImageUrl"
                                value={formState.plateImageUrl ?? ''}
                                onChange={handleChange}
                                className={inputClasses}
                                placeholder="https://..."
                            />
                        </div>
                        {formState.plateImageUrl && (
                            <div className="mt-4 flex justify-center items-center bg-slate-50 rounded-2xl p-4 border border-medium">
                                <img
                                    src={formState.plateImageUrl}
                                    alt="CCTV snapshot preview"
                                    className="max-w-sm h-auto rounded-lg shadow-lg"
                                    style={{ aspectRatio: '16/9', objectFit: 'cover' }}
                                />
                            </div>
                        )}
                    </div>

                    <div className="pt-4">
                       <label className={labelClasses} htmlFor="remarks">Remarks (Mandatory)</label>
                       <textarea id="remarks" name="remarks" value={formState.remarks ?? ''} onChange={handleChange} required className={`${inputClasses} h-28`} />
                    </div>

                    <div className="flex justify-end space-x-4 pt-6">
                        <button type="button" onClick={onCancel} className="bg-slate-100 border border-slate-300 text-slate-700 font-bold py-2 px-6 rounded-lg hover:bg-slate-200 hover:border-slate-400 transition-all duration-200">Cancel</button>
                        <button type="submit" className="bg-gradient-to-r from-accent to-primary text-white font-bold py-2 px-6 rounded-lg hover:from-accent-hover hover:to-accent focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent transition-all duration-200 shadow-lg hover:shadow-indigo-300/50">Save Changes</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const ParkingManagement: React.FC = () => {
    const [data, setData] = useState<ParkingActivity[]>(mockParkingActivity);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<SortConfig<ParkingActivity>>(null);
    const [viewItem, setViewItem] = useState<ParkingActivity | null>(null);
    const [editingItem, setEditingItem] = useState<ParkingActivity | null>(null);

    const filteredData = useMemo(() => {
        let filtered = data.filter((item) =>
            Object.values(item).some((val) =>
                String(val).toLowerCase().includes(searchTerm.toLowerCase())
            )
        );

        if (sortConfig !== null) {
            filtered.sort((a, b) => {
                const valA = a[sortConfig.key] ?? '';
                const valB = b[sortConfig.key] ?? '';
                if (valA < valB) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (valA > valB) return sortConfig.direction === 'ascending' ? 1 : -1;
                return 0;
            });
        }
        return filtered;
    }, [data, searchTerm, sortConfig]);

    const handleExportCSV = () => {
        if (!filteredData.length) {
            alert('No data to export.');
            return;
        }
    
        const exportColumns: { key: keyof ParkingActivity; title: string }[] = [
            { key: 'id', title: 'Record ID' },
            { key: 'parkingType', title: 'Parking Type' },
            { key: 'entryType', title: 'Entry Type' },
            { key: 'checkIn', title: 'Check-in' },
            { key: 'checkOut', title: 'Check-out' },
            { key: 'duration', title: 'Duration' },
            { key: 'fee', title: 'Fee' },
            { key: 'status', title: 'Status' },
            { key: 'memberId', title: 'Member ID' },
            { key: 'membersCardId', title: "Member's Card ID" },
            { key: 'paymentType', title: 'Payment Type' },
            { key: 'paidAmount', title: 'Paid Amount' },
            { key: 'remarks', title: 'Remarks' },
        ];
    
        const headers = exportColumns.map(c => c.title).join(',');
    
        const rows = filteredData.map(row => {
            return exportColumns.map(col => {
                let val = row[col.key] ?? '';
                let strVal = String(val);
                // Escape commas and quotes for CSV format
                if (strVal.includes(',') || strVal.includes('"') || strVal.includes('\n')) {
                    strVal = `"${strVal.replace(/"/g, '""')}"`;
                }
                return strVal;
            }).join(',');
        }).join('\n');
    
        const csvContent = `${headers}\n${rows}`;
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', 'parking_activity_export.csv');
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    const columns: ColumnDef<ParkingActivity>[] = [
        { accessorKey: 'id', header: 'Record ID', cell: (info) => info.id },
        { accessorKey: 'parkingType', header: 'Parking Type', cell: (info) => info.parkingType },
        { accessorKey: 'entryType', header: 'Entry Type', cell: (info) => info.entryType },
        { accessorKey: 'checkIn', header: 'Check-in', cell: (info) => info.checkIn },
        { accessorKey: 'status', header: 'Status', cell: (info) => (
            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                info.status === 'Parked' ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'
            }`}>{info.status}</span>
        )},
        { accessorKey: 'paymentType', header: 'Payment Type', cell: (info) => info.paymentType },
        { accessorKey: 'paidAmount', header: 'Paid Amount', cell: (info) => `Rp ${info.paidAmount.toLocaleString()}` },
    ];

    const handleView = (item: ParkingActivity) => {
      setEditingItem(null);
      setViewItem(item);
    };
    const handleEdit = (item: ParkingActivity) => {
      setViewItem(null);
      setEditingItem(item);
    };
    const handleUpdate = (updatedItem: ParkingActivity) => {
        if (!updatedItem.remarks?.trim()) {
            alert('Remarks are mandatory for edits.');
            return;
        }
        setData(d => d.map(i => i.id === updatedItem.id ? updatedItem : i));
        setEditingItem(null);
    };
    const handleCancelEdit = () => setEditingItem(null);

    const renderDetailView = () => {
        if (!viewItem) return null;

        const DetailField: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
            <div className="bg-slate-50 border border-medium rounded-xl p-4">
                <p className="block text-primary text-sm font-bold mb-1">{label}</p>
                <div className="mt-1">{children}</div>
            </div>
        );
        
        const TextValue: React.FC<{children: React.ReactNode}> = ({ children }) => (
            <p className="text-lg font-semibold text-primary break-words">{children}</p>
        );
    
        const DetailSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
            <div className="space-y-4">
                <h4 className="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-accent-hover to-accent pb-2 border-b-2 border-medium">{title}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {children}
                </div>
            </div>
        );
    
        return (
            <div className="animate-fade-in relative bg-white text-primary p-8 rounded-3xl overflow-hidden shadow-2xl border border-medium">
                 <FuturisticCircleBgLightIcon className="absolute top-0 left-0 w-full h-full opacity-20 z-0" />
                 <div className="relative z-10 space-y-8">
                    <div className="flex justify-between items-center">
                        <h3 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-accent to-primary">Parking Activity Details</h3>
                        <button
                            onClick={() => setViewItem(null)}
                            className="bg-slate-100 border border-slate-300 text-slate-700 font-bold py-2 px-6 rounded-lg hover:bg-slate-200 hover:border-slate-400 transition-all duration-200"
                        >
                            &larr; Back to List
                        </button>
                    </div>
                    
                    <DetailSection title="Session Details">
                        <DetailField label="Record ID"><TextValue>{viewItem.id}</TextValue></DetailField>
                        <DetailField label="Status">
                             <span className={`px-3 py-1.5 text-sm font-bold rounded-full inline-block ${
                                viewItem.status === 'Parked' ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'
                            }`}>{viewItem.status}</span>
                        </DetailField>
                        <DetailField label="Check-in Time"><TextValue>{viewItem.checkIn}</TextValue></DetailField>
                        <DetailField label="Check-out Time"><TextValue>{viewItem.checkOut || 'Not Checked Out'}</TextValue></DetailField>
                        <DetailField label="Duration"><TextValue>{viewItem.duration}</TextValue></DetailField>
                    </DetailSection>
        
                    <DetailSection title="Parking & Entry Information">
                        <DetailField label="Parking Type"><TextValue>{viewItem.parkingType}</TextValue></DetailField>
                        <DetailField label="Entry Type"><TextValue>{viewItem.entryType}</TextValue></DetailField>
                        {viewItem.memberId && <DetailField label="Member ID"><TextValue>{viewItem.memberId}</TextValue></DetailField>}
                        {viewItem.membersCardId && <DetailField label="Member Card ID"><TextValue>{viewItem.membersCardId}</TextValue></DetailField>}
                        {viewItem.entryType === 'Print Ticket' && (
                            <DetailField label="Parking Ticket">
                                <a href="#" onClick={(e) => e.preventDefault()} className="text-accent hover:text-accent-hover text-lg font-semibold transition-colors">View Ticket PDF</a>
                            </DetailField>
                        )}
                    </DetailSection>
        
                    <DetailSection title="Payment Details">
                        <DetailField label="Payment Type"><TextValue>{viewItem.paymentType}</TextValue></DetailField>
                        <DetailField label="Fee"><TextValue>Rp {viewItem.fee.toLocaleString()}</TextValue></DetailField>
                        <DetailField label="Paid Amount"><TextValue>Rp {viewItem.paidAmount.toLocaleString()}</TextValue></DetailField>
                    </DetailSection>
        
                    {viewItem.remarks && viewItem.remarks.trim() && (
                        <div className="space-y-4">
                             <h4 className="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-accent-hover to-accent pb-2 border-b-2 border-medium">Remarks</h4>
                            <p className="whitespace-pre-wrap bg-slate-50 border border-medium p-4 rounded-xl text-primary">{viewItem.remarks}</p>
                        </div>
                    )}
                    
                    {viewItem.plateImageUrl && (
                        <div className="space-y-4">
                           <h4 className="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-accent-hover to-accent pb-2 border-b-2 border-medium">CCTV Snapshot</h4>
                           <div className="flex justify-center items-center bg-slate-50 rounded-2xl p-4 border border-medium">
                                <img
                                    src={viewItem.plateImageUrl}
                                    alt={`CCTV Snapshot for Parking ID ${viewItem.id}`}
                                    className="max-w-md h-auto rounded-lg shadow-lg"
                                    style={{ aspectRatio: '16/9', objectFit: 'cover' }}
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    const renderActions = (item: ParkingActivity) => (
        <div className="flex items-center justify-end space-x-2">
            <button onClick={() => handleView(item)} className="p-2 text-sky-500 hover:text-sky-600"><ViewIcon className="w-5 h-5"/></button>
            <button onClick={() => handleEdit(item)} className="p-2 text-amber-500 hover:text-amber-600"><EditIcon className="w-5 h-5"/></button>
        </div>
    );

    const renderTable = () => (
      <DataTable
        data={filteredData}
        columns={columns}
        sortConfig={sortConfig}
        setSortConfig={setSortConfig}
        renderActions={renderActions}
      />
    );
    
    const mainContent = viewItem ? renderDetailView() : editingItem ? <ParkingEditForm item={editingItem} onSave={handleUpdate} onCancel={handleCancelEdit} /> : null;

    return (
        <ManagementPage
            title="Parking Activity"
            data={filteredData}
            columns={columns}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            onExport={handleExportCSV}
            renderTable={renderTable}
        >
            {mainContent}
        </ManagementPage>
    );
};

export default ParkingManagement;