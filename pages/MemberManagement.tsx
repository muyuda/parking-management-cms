import React, { useState, useMemo, useEffect } from 'react';
import type { Member, Card } from '../types';
import { mockMembers, mockMembershipFees, mockCards } from '../data/mockData';
import DataTable, { SortConfig, ColumnDef } from '../components/DataTable';
import ManagementPage from '../components/ManagementPage';
import { ViewIcon, EditIcon, DeleteIcon, FuturisticCircleBgLightIcon } from '../components/icons/Icons';

// Helper to get today's date in YYYY-MM-DD format
const getTodayDateString = () => new Date().toISOString().split('T')[0];

const MemberEditForm = ({ item, onSave, onCancel, isAddingNew, availableCards }: { item: Member, onSave: (item: Member, proofFile?: File) => void, onCancel: () => void, isAddingNew: boolean, availableCards: Card[] }) => {
    const [formState, setFormState] = useState(item);
    const [proofOfPayment, setProofOfPayment] = useState<File | null>(null);

    const membershipFee = useMemo(() => {
        return mockMembershipFees.find(f => f.membershipType === formState.membershipType)?.fee ?? 0;
    }, [formState.membershipType]);

    const needsPaymentProof = useMemo(() => {
        if (membershipFee > 0) {
            // New active members need proof
            if (isAddingNew && formState.status === 'Active') return true;
            // Existing members being activated need proof
            if (!isAddingNew && item.status === 'Inactive' && formState.status === 'Active') return true;
        }
        return false;
    }, [formState.status, membershipFee, isAddingNew, item.status]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormState(prev => ({ ...prev, [name]: name === 'endDate' && value === '' ? null : value }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setProofOfPayment(e.target.files[0]);
        } else {
            setProofOfPayment(null);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (needsPaymentProof && !proofOfPayment) {
            alert('Proof of payment is required to activate this membership.');
            return;
        }
        onSave(formState, proofOfPayment);
    };
    
    const inputClasses = "w-full px-4 py-3 text-primary bg-input-bg border border-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition-all duration-300";
    const labelClasses = "block text-primary text-sm font-bold mb-2";

    return (
        <div className="relative bg-white p-8 rounded-3xl shadow-2xl border border-medium overflow-hidden animate-fade-in">
            <FuturisticCircleBgLightIcon className="absolute top-0 left-0 w-full h-full opacity-20 z-0" />
            <div className="relative z-10">
                <h3 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-accent to-primary mb-8">
                    {isAddingNew ? 'Add New Member' : `Editing Member: ${item.name}`}
                </h3>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div><label className={labelClasses}>Name</label><input type="text" name="name" value={formState.name} onChange={handleChange} className={inputClasses} required /></div>
                        <div><label className={labelClasses}>Email</label><input type="email" name="email" value={formState.email} onChange={handleChange} className={inputClasses} required /></div>
                        <div><label className={labelClasses}>Phone</label><input type="tel" name="phone" value={formState.phone} onChange={handleChange} className={inputClasses} required /></div>
                        <div>
                            <label className={labelClasses}>Membership Type</label>
                            <select name="membershipType" value={formState.membershipType} onChange={handleChange} className={inputClasses}>
                                <option value="Paid">Paid</option>
                                <option value="Employee">Employee</option>
                                <option value="Patient Related">Patient Related</option>
                                <option value="Temporary">Temporary</option>
                            </select>
                        </div>
                        <div>
                            <label className={labelClasses}>Status</label>
                            <select name="status" value={formState.status} onChange={handleChange} className={inputClasses}>
                                <option value="Active">Active</option>
                                <option value="Inactive">Inactive</option>
                            </select>
                        </div>
                        <div>
                           <label className={labelClasses}>Membership Card ID</label>
                           <select name="membershipCardId" value={formState.membershipCardId} onChange={handleChange} className={inputClasses} required>
                               <option value="">Select an available card</option>
                               {availableCards.map(card => (
                                   <option key={card.id} value={card.id}>
                                       {card.id} ({card.cardNumber})
                                   </option>
                               ))}
                           </select>
                        </div>
                        <div><label className={labelClasses}>Start Date</label><input type="date" name="startDate" value={formState.startDate} onChange={handleChange} className={inputClasses} required /></div>
                        <div><label className={labelClasses}>End Date</label><input type="date" name="endDate" value={formState.endDate || ''} onChange={handleChange} className={inputClasses} /></div>
                        {formState.membershipType === 'Patient Related' && (
                            <div><label className={labelClasses}>Patient ID</label><input type="text" name="patientId" value={formState.patientId ?? ''} onChange={handleChange} className={inputClasses} required /></div>
                        )}
                    </div>
                    
                    {needsPaymentProof && (
                        <div className="pt-4 mt-6 border-t border-medium">
                            <h4 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-accent-hover to-accent">Payment Required</h4>
                            <p className="text-light mb-4">A fee of Rp {membershipFee.toLocaleString()} is required for activation.</p>
                             <div>
                                <label className={labelClasses}>Proof of Payment</label>
                                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-accent/50 border-dashed rounded-lg bg-slate-50">
                                    <div className="space-y-1 text-center">
                                        <svg className="mx-auto h-12 w-12 text-accent" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                                            <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                        <div className="flex text-sm text-slate-600 justify-center">
                                            <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-accent hover:text-accent-hover focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-accent">
                                                <span>Upload a file</span>
                                                <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept="image/*,.pdf" />
                                            </label>
                                            <p className="pl-1">or drag and drop</p>
                                        </div>
                                        <p className="text-xs text-slate-500">PNG, JPG, GIF, PDF</p>
                                        {proofOfPayment && <p className="text-sm text-green-600 font-medium pt-2">File selected: {proofOfPayment.name}</p>}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="flex justify-end space-x-4 pt-6">
                        <button type="button" onClick={onCancel} className="bg-slate-100 border border-slate-300 text-slate-700 font-bold py-2 px-6 rounded-lg hover:bg-slate-200 hover:border-slate-400 transition-all duration-200">Cancel</button>
                        <button type="submit" className="bg-gradient-to-r from-accent to-primary text-white font-bold py-2 px-6 rounded-lg hover:from-accent-hover hover:to-accent focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent transition-all duration-200 shadow-lg hover:shadow-indigo-300/50">Save Changes</button>
                    </div>
                </form>
            </div>
        </div>
    );
};


const MemberManagement: React.FC = () => {
    const [data, setData] = useState<Member[]>(mockMembers);
    const [cardsData, setCardsData] = useState<Card[]>(mockCards);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<SortConfig<Member>>(null);
    const [viewItem, setViewItem] = useState<Member | null>(null);
    const [editingItem, setEditingItem] = useState<Member | null>(null);
    const [isAddingNew, setIsAddingNew] = useState(false);

    const availableCards = useMemo(() => {
        const inactiveCards = cardsData.filter(card => card.status === 'Inactive');
        if (editingItem && editingItem.membershipCardId) {
            const currentCard = cardsData.find(card => card.id === editingItem.membershipCardId);
            if (currentCard && !inactiveCards.some(c => c.id === currentCard.id)) {
                return [currentCard, ...inactiveCards];
            }
        }
        return inactiveCards;
    }, [editingItem, cardsData]);

    const processedData = useMemo(() => {
        let filtered = data.filter((item) =>
            Object.values(item).some((val) =>
                String(val).toLowerCase().includes(searchTerm.toLowerCase())
            )
        );

        if (sortConfig !== null) {
            filtered.sort((a, b) => {
                const valA = a[sortConfig.key];
                const valB = b[sortConfig.key];
                if (valA === null) return 1;
                if (valB === null) return -1;
                if (valA < valB) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (valA > valB) return sortConfig.direction === 'ascending' ? 1 : -1;
                return 0;
            });
        }
        
        return filtered;

    }, [data, searchTerm, sortConfig]);

    const columns: ColumnDef<Member>[] = [
        { accessorKey: 'name', header: 'Name', cell: (info) => info.name },
        { accessorKey: 'membershipType', header: 'Membership', cell: (info) => info.membershipType },
        { accessorKey: 'status', header: 'Status', cell: (info) => (
            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                info.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {info.status}
            </span>
        )},
        { accessorKey: 'startDate', header: 'Start Date', cell: (info) => info.startDate },
        { accessorKey: 'endDate', header: 'End Date', cell: (info) => info.endDate || 'Ongoing' },
        { accessorKey: 'membershipCardId', header: 'Card ID', cell: (info) => info.membershipCardId },
    ];

    const handleView = (item: Member) => {
        setViewItem(item);
        setEditingItem(null);
        setIsAddingNew(false);
    }
    const handleEdit = (item: Member) => {
        setEditingItem(item);
        setViewItem(null);
        setIsAddingNew(false);
    }
    const handleDelete = (item: Member) => {
        if (window.confirm(`Are you sure you want to delete member ${item.name}?`)) {
            setData(d => d.filter(i => i.id !== item.id));
        }
    };
    const handleAddNew = () => {
        const today = getTodayDateString();
        const nextYear = new Date();
        nextYear.setFullYear(nextYear.getFullYear() + 1);
        
        setIsAddingNew(true);
        setEditingItem({
            id: `M${Date.now()}`,
            name: '',
            email: '',
            phone: '',
            membershipType: 'Paid',
            status: 'Active',
            startDate: today,
            endDate: nextYear.toISOString().split('T')[0],
            membershipCardId: '',
            paymentHistory: [],
        });
        setViewItem(null);
    };

    const handleSave = (updatedItem: Member, proofFile?: File) => {
        const originalItem = isAddingNew ? null : data.find(m => m.id === updatedItem.id);
        const membershipFee = mockMembershipFees.find(f => f.membershipType === updatedItem.membershipType)?.fee ?? 0;
        
        if (proofFile && membershipFee > 0) {
            const proofUrl = URL.createObjectURL(proofFile);
            updatedItem.paymentHistory.push({
                date: getTodayDateString(),
                amount: membershipFee,
                proofUrl,
            });
        }
        
        if (isAddingNew) {
            setData(prev => [updatedItem, ...prev]);
        } else {
            setData(prev => prev.map(item => item.id === updatedItem.id ? updatedItem : item));
        }
        
        // Update cards data for consistency
        const newCardId = updatedItem.membershipCardId;
        const oldCardId = originalItem?.membershipCardId;

        if (newCardId !== oldCardId) {
            setCardsData(prevCards => {
                let newCards = [...prevCards];
                
                // Make the old card inactive if it exists and was assigned to this member
                if (oldCardId && originalItem) {
                    const oldCardIndex = newCards.findIndex(c => c.id === oldCardId);
                    if (oldCardIndex > -1) {
                        const newHistory = [...newCards[oldCardIndex].memberHistory];
                        if (!newHistory.includes(originalItem.id)) {
                            newHistory.push(originalItem.id);
                        }
                        newCards[oldCardIndex] = {
                            ...newCards[oldCardIndex],
                            status: 'Inactive',
                            currentMemberId: null,
                            memberHistory: newHistory
                        };
                    }
                }

                // Assign the new card to the member and set status to Unretrieved
                if (newCardId) {
                    const newCardIndex = newCards.findIndex(c => c.id === newCardId);
                    if (newCardIndex > -1) {
                        newCards[newCardIndex] = {
                            ...newCards[newCardIndex],
                            status: 'Unretrieved',
                            currentMemberId: updatedItem.id
                        };
                    }
                }
                return newCards;
            });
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
                    <div className="flex justify-between items-center"><h3 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-accent to-primary">Member Details</h3><button onClick={() => setViewItem(null)} className="bg-slate-100 border border-slate-300 text-slate-700 font-bold py-2 px-6 rounded-lg hover:bg-slate-200 hover:border-slate-400 transition-all duration-200">&larr; Back to List</button></div>
                    <DetailSection title="Personal Information"><DetailField label="Member ID"><TextValue>{viewItem.id}</TextValue></DetailField><DetailField label="Name"><TextValue>{viewItem.name}</TextValue></DetailField><DetailField label="Email"><TextValue>{viewItem.email}</TextValue></DetailField><DetailField label="Phone"><TextValue>{viewItem.phone}</TextValue></DetailField></DetailSection>
                    <DetailSection title="Membership Details">
                        <DetailField label="Status">
                            <span className={`px-3 py-1.5 text-sm font-bold rounded-full inline-block ${
                                viewItem.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                            }`}>
                                {viewItem.status}
                            </span>
                        </DetailField>
                        <DetailField label="Membership Type"><TextValue>{viewItem.membershipType}</TextValue></DetailField>
                        {viewItem.patientId && <DetailField label="Patient ID"><TextValue>{viewItem.patientId}</TextValue></DetailField>}
                        <DetailField label="Card ID"><TextValue>{viewItem.membershipCardId}</TextValue></DetailField>
                        <DetailField label="Start Date"><TextValue>{viewItem.startDate}</TextValue></DetailField>
                        <DetailField label="End Date"><TextValue>{viewItem.endDate || 'Ongoing'}</TextValue></DetailField>
                    </DetailSection>
                    {viewItem.paymentHistory.length > 0 && (
                        <div className="space-y-4">
                           <h4 className="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-accent-hover to-accent pb-2 border-b-2 border-medium">Payment History</h4>
                           <div className="overflow-x-auto bg-slate-50 rounded-xl border border-medium">
                               <table className="min-w-full text-sm">
                                   <thead className="text-primary bg-slate-100"><tr className="border-b border-medium"><th className="px-4 py-2 text-left">Date</th><th className="px-4 py-2 text-left">Amount</th><th className="px-4 py-2 text-left">Proof</th></tr></thead>
                                   <tbody>{viewItem.paymentHistory.map((p, i) => (<tr key={i} className="border-b border-medium last:border-b-0"><td className="px-4 py-2">{p.date}</td><td className="px-4 py-2">Rp {p.amount.toLocaleString()}</td><td className="px-4 py-2"><a href={p.proofUrl} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">View Proof</a></td></tr>))}</tbody>
                               </table>
                           </div>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    const renderActions = (item: Member) => (
        <div className="flex items-center justify-end space-x-2">
            <button onClick={() => handleView(item)} className="p-2 text-sky-500 hover:text-sky-600"><ViewIcon className="w-5 h-5"/></button>
            <button onClick={() => handleEdit(item)} className="p-2 text-amber-500 hover:text-amber-600"><EditIcon className="w-5 h-5"/></button>
            <button onClick={() => handleDelete(item)} className="p-2 text-red-500 hover:text-red-600"><DeleteIcon className="w-5 h-5"/></button>
        </div>
    );
    
    const renderTable = () => (
      <DataTable
        data={processedData}
        columns={columns}
        sortConfig={sortConfig}
        setSortConfig={setSortConfig}
        renderActions={renderActions}
      />
    );

    const mainContent = viewItem ? renderDetailView() : (editingItem || isAddingNew) ? <MemberEditForm item={editingItem!} onSave={handleSave} onCancel={handleCancel} isAddingNew={isAddingNew} availableCards={availableCards} /> : null;

    return (
        <ManagementPage
            title="Members"
            data={processedData}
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

export default MemberManagement;