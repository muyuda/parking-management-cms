import React, { useState, useMemo } from 'react';
import type { Card } from '../types';
import { mockCards } from '../data/mockData';
import DataTable, { SortConfig, ColumnDef } from '../components/DataTable';
import ManagementPage from '../components/ManagementPage';
import { ViewIcon, EditIcon, FuturisticCircleBgLightIcon } from '../components/icons/Icons';

const getTodayDateString = () => new Date().toISOString().split('T')[0];

const CardEditForm = ({ item, onSave, onCancel, isAddingNew }: { item: Card, onSave: (item: Card) => void, onCancel: () => void, isAddingNew: boolean }) => {
    const [formState, setFormState] = useState(item);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        const finalValue = (name === 'currentMemberId' && value === '') ? null : value;
        setFormState(prev => ({ ...prev, [name]: finalValue }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formState);
    };
    
    const inputClasses = "w-full px-4 py-3 text-primary bg-input-bg border border-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition-all duration-300";
    const labelClasses = "block text-primary text-sm font-bold mb-2";
    
    const isEditingUnretrieved = item.status === 'Unretrieved' && !isAddingNew;

    return (
        <div className="relative bg-white p-8 rounded-3xl shadow-2xl border border-medium overflow-hidden animate-fade-in">
            <FuturisticCircleBgLightIcon className="absolute top-0 left-0 w-full h-full opacity-20 z-0" />
            <div className="relative z-10">
                <h3 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-accent to-primary mb-8">
                    {isAddingNew ? 'Add New Card' : `Editing Card: ${item.cardNumber}`}
                </h3>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div>
                            <label className={labelClasses}>Card Number</label>
                            <input type="text" name="cardNumber" value={formState.cardNumber} onChange={handleChange} className={`${inputClasses} ${!isAddingNew ? 'bg-slate-100 cursor-not-allowed' : ''}`} required readOnly={!isAddingNew} />
                        </div>
                        <div>
                            <label className={labelClasses}>Status</label>
                             <select name="status" value={formState.status} onChange={handleChange} className={inputClasses}>
                                {isEditingUnretrieved ? (
                                    <>
                                        <option value="Unretrieved">Unretrieved</option>
                                        <option value="Active">Active</option>
                                    </>
                                ) : (
                                    <>
                                        {/* Unretrieved is an automatic status, only show if it's the current state */}
                                        {formState.status === 'Unretrieved' && (
                                            <option value="Unretrieved">Unretrieved</option>
                                        )}
                                        <option value="Active">Active</option>
                                        <option value="Inactive">Inactive</option>
                                        <option value="Expired">Expired</option>
                                        <option value="Missing">Missing</option>
                                        <option value="Broken / Scraps">Broken / Scraps</option>
                                        <option value="Wrong Inputs">Wrong Inputs</option>
                                    </>
                                )}
                            </select>
                        </div>
                        <div>
                            <label className={labelClasses}>Current Member ID</label>
                            <input type="text" name="currentMemberId" value={formState.currentMemberId ?? ''} onChange={handleChange} className={inputClasses} placeholder="Assign Member ID or leave blank" />
                        </div>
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


const CardManagement: React.FC = () => {
    const [data, setData] = useState<Card[]>(mockCards);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<SortConfig<Card>>(null);
    const [viewItem, setViewItem] = useState<Card | null>(null);
    const [editingItem, setEditingItem] = useState<Card | null>(null);
    const [isAddingNew, setIsAddingNew] = useState(false);

    const filteredData = useMemo(() => {
        let filtered = data.filter((item) =>
            Object.values(item).some((val) =>
                String(val).toLowerCase().includes(searchTerm.toLowerCase())
            )
        );

        if (sortConfig !== null) {
            filtered.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'ascending' ? 1 : -1;
                return 0;
            });
        }
        return filtered;
    }, [data, searchTerm, sortConfig]);

    const columns: ColumnDef<Card>[] = [
        { accessorKey: 'cardNumber', header: 'Card ID', cell: (info) => info.cardNumber },
        { accessorKey: 'currentMemberId', header: 'Current Member ID', cell: (info) => info.currentMemberId || 'N/A' },
        { accessorKey: 'issueDate', header: 'Issue Date', cell: (info) => info.issueDate },
        { accessorKey: 'status', header: 'Status', cell: (info) => {
            const statusColors: Record<Card['status'], string> = {
                'Active': 'bg-green-100 text-green-800',
                'Inactive': 'bg-slate-100 text-slate-800',
                'Unretrieved': 'bg-sky-100 text-sky-800',
                'Expired': 'bg-red-100 text-red-800',
                'Missing': 'bg-yellow-100 text-yellow-800',
                'Broken / Scraps': 'bg-gray-100 text-gray-800',
                'Wrong Inputs': 'bg-purple-100 text-purple-800',
            };
            return (
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${statusColors[info.status] || 'bg-slate-100 text-slate-800'}`}>
                    {info.status}
                </span>
            );
        }},
    ];
    
    const handleView = (item: Card) => {
        setViewItem(item);
        setEditingItem(null);
        setIsAddingNew(false);
    };
    const handleEdit = (item: Card) => {
        setEditingItem(item);
        setViewItem(null);
        setIsAddingNew(false);
    };
    
    const handleAddNew = () => {
        setIsAddingNew(true);
        setEditingItem({
            id: `C${Date.now()}`,
            cardNumber: `**** **** **** ${String(Date.now()).slice(-4)}`,
            currentMemberId: null,
            memberHistory: [],
            issueDate: getTodayDateString(),
            status: 'Inactive',
        });
        setViewItem(null);
    };

    const handleSave = (updatedItem: Card) => {
        const originalItem = isAddingNew ? null : data.find(c => c.id === updatedItem.id);
        
        let finalItem = {...updatedItem};
        
        const terminalStatuses: Array<Card['status']> = ['Missing', 'Broken / Scraps', 'Wrong Inputs'];

        if (terminalStatuses.includes(finalItem.status)) {
            if (finalItem.currentMemberId) {
                if (originalItem && originalItem.currentMemberId) {
                    finalItem.memberHistory = [...originalItem.memberHistory, originalItem.currentMemberId];
                }
                finalItem.currentMemberId = null;
            }
        } 
        else {
            if (originalItem && originalItem.currentMemberId && originalItem.currentMemberId !== finalItem.currentMemberId) {
                finalItem.memberHistory = [...originalItem.memberHistory, originalItem.currentMemberId];
            }

            const memberIsAssigned = !!finalItem.currentMemberId;
            if (memberIsAssigned) {
                if (finalItem.status === 'Inactive' || finalItem.status === 'Expired') {
                    finalItem.status = 'Unretrieved';
                }
            } else {
                if (finalItem.status === 'Active' || finalItem.status === 'Unretrieved') {
                    finalItem.status = 'Inactive';
                }
            }
        }

        if (isAddingNew) {
            setData(prev => [finalItem, ...prev]);
        } else {
            setData(prev => prev.map(item => item.id === finalItem.id ? finalItem : item));
        }
        
        setEditingItem(null);
        setIsAddingNew(false);
    };

    const handleCancel = () => {
        setEditingItem(null);
        setIsAddingNew(false);
    };


    const renderDetailView = () => {
        if (!viewItem) return null;
        
        const statusColors: Record<Card['status'], string> = {
            'Active': 'bg-green-100 text-green-800',
            'Inactive': 'bg-slate-100 text-slate-800',
            'Unretrieved': 'bg-sky-100 text-sky-800',
            'Expired': 'bg-red-100 text-red-800',
            'Missing': 'bg-yellow-100 text-yellow-800',
            'Broken / Scraps': 'bg-gray-100 text-gray-800',
            'Wrong Inputs': 'bg-purple-100 text-purple-800',
        };

        const DetailField: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
            <div className="bg-slate-50 border border-medium rounded-xl p-4">
                <p className="block text-primary text-sm font-bold mb-1">{label}</p>
                <div className="mt-1">{children}</div>
            </div>
        );
        const TextValue: React.FC<{children: React.ReactNode}> = ({ children }) => <p className="text-lg font-semibold text-primary break-words">{children}</p>;
        const DetailSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
            <div className="space-y-4">
                <h4 className="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-accent-hover to-accent pb-2 border-b-2 border-medium">{title}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{children}</div>
            </div>
        );

        return (
             <div className="animate-fade-in relative bg-white text-primary p-8 rounded-3xl overflow-hidden shadow-2xl border border-medium">
                 <FuturisticCircleBgLightIcon className="absolute top-0 left-0 w-full h-full opacity-20 z-0" />
                 <div className="relative z-10 space-y-8">
                    <div className="flex justify-between items-center">
                        <h3 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-accent to-primary">Card Details</h3>
                        <button onClick={() => setViewItem(null)} className="bg-slate-100 border border-slate-300 text-slate-700 font-bold py-2 px-6 rounded-lg hover:bg-slate-200 hover:border-slate-400 transition-all duration-200">&larr; Back to List</button>
                    </div>
                    <DetailSection title="Card Information">
                        <DetailField label="Card ID"><TextValue>{viewItem.id}</TextValue></DetailField>
                        <DetailField label="Card Number"><TextValue>{viewItem.cardNumber}</TextValue></DetailField>
                        <DetailField label="Issue Date"><TextValue>{viewItem.issueDate}</TextValue></DetailField>
                        <DetailField label="Status">
                            <span className={`px-3 py-1.5 text-sm font-bold rounded-full inline-block ${statusColors[viewItem.status] || 'bg-slate-100 text-slate-800'}`}>
                                {viewItem.status}
                            </span>
                        </DetailField>
                        <DetailField label="Current Member"><TextValue>{viewItem.currentMemberId || 'Not Assigned'}</TextValue></DetailField>
                    </DetailSection>
                    
                    {viewItem.memberHistory.length > 0 && (
                        <div className="space-y-4">
                           <h4 className="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-accent-hover to-accent pb-2 border-b-2 border-medium">Previous Owners</h4>
                           <div className="bg-slate-50 rounded-xl border border-medium p-4">
                               <ul className="list-disc list-inside text-primary space-y-1">
                                    {viewItem.memberHistory.map((memberId, index) => (
                                        <li key={index} className="font-mono">{memberId}</li>
                                    ))}
                               </ul>
                           </div>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    const renderActions = (item: Card) => (
        <div className="flex items-center justify-end space-x-2">
            <button onClick={() => handleView(item)} className="p-2 text-sky-500 hover:text-sky-600" aria-label={`View details for ${item.cardNumber}`}><ViewIcon className="w-5 h-5"/></button>
            <button onClick={() => handleEdit(item)} className="p-2 text-amber-500 hover:text-amber-600" aria-label={`Edit ${item.cardNumber}`}><EditIcon className="w-5 h-5"/></button>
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
    
    const mainContent = viewItem ? renderDetailView() : (editingItem || isAddingNew) ? <CardEditForm item={editingItem!} onSave={handleSave} onCancel={handleCancel} isAddingNew={isAddingNew} /> : null;

    return (
        <ManagementPage
            title="Cards"
            data={filteredData}
            columns={columns}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            onAddNew={handleAddNew}
            renderTable={renderTable}
        >
            {mainContent}
        </ManagementPage>
    );
};

export default CardManagement;