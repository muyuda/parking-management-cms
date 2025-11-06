import React, { useState, useMemo } from 'react';
import type { User } from '../types';
import { mockUsers, mockRoles } from '../data/mockData';
import DataTable, { SortConfig, ColumnDef } from '../components/DataTable';
import ManagementPage from '../components/ManagementPage';
import { ViewIcon, EditIcon, DeleteIcon, FuturisticCircleBgLightIcon } from '../components/icons/Icons';

const UserEditForm = ({ item, onSave, onCancel, isAddingNew }: { item: User, onSave: (item: User) => void, onCancel: () => void, isAddingNew: boolean }) => {
    const [formState, setFormState] = useState(item);
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormState(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if ((isAddingNew || password) && password !== confirmPassword) {
            alert('Passwords do not match.');
            return;
        }
        onSave(formState);
    };
    
    const inputClasses = "w-full px-4 py-3 text-primary bg-input-bg border border-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition-all duration-300";
    const labelClasses = "block text-primary text-sm font-bold mb-2";

    return (
        <div className="relative bg-white p-8 rounded-3xl shadow-2xl border border-medium overflow-hidden animate-fade-in">
            <FuturisticCircleBgLightIcon className="absolute top-0 left-0 w-full h-full opacity-20 z-0" />
            <div className="relative z-10">
                <h3 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-accent to-primary mb-8">
                    {isAddingNew ? 'Add New User' : `Editing User: ${item.username}`}
                </h3>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div><label className={labelClasses}>Username</label><input type="text" name="username" value={formState.username} onChange={handleChange} className={inputClasses} required /></div>
                        <div><label className={labelClasses}>Email</label><input type="email" name="email" value={formState.email} onChange={handleChange} className={inputClasses} required /></div>
                        <div>
                            <label className={labelClasses}>Role</label>
                            <select name="role" value={formState.role} onChange={handleChange} className={inputClasses}>
                                {mockRoles.map(role => <option key={role.id} value={role.name}>{role.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className={labelClasses}>Status</label>
                            <select name="status" value={formState.status} onChange={handleChange} className={inputClasses}>
                                <option value="Active">Active</option>
                                <option value="Suspended">Suspended</option>
                            </select>
                        </div>
                        <div>
                            <label className={labelClasses}>Password</label>
                            <input type="password" name="password" value={password} onChange={e => setPassword(e.target.value)} placeholder={isAddingNew ? 'Set password' : 'Leave blank to keep unchanged'} className={inputClasses} required={isAddingNew} />
                        </div>
                        <div>
                            <label className={labelClasses}>Confirm Password</label>
                            <input type="password" name="confirmPassword" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Confirm new password" className={inputClasses} required={isAddingNew || !!password} />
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

const UserManagement: React.FC = () => {
    const [data, setData] = useState<User[]>(mockUsers);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<SortConfig<User>>(null);
    const [viewItem, setViewItem] = useState<User | null>(null);
    const [editingItem, setEditingItem] = useState<User | null>(null);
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

    const columns: ColumnDef<User>[] = [
        { accessorKey: 'username', header: 'Username', cell: (info) => info.username },
        { accessorKey: 'email', header: 'Email', cell: (info) => info.email },
        { accessorKey: 'role', header: 'Role', cell: (info) => info.role },
        { accessorKey: 'lastLogin', header: 'Last Login', cell: (info) => info.lastLogin },
        { accessorKey: 'status', header: 'Status', cell: (info) => (
            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                info.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>{info.status}</span>
        )},
    ];

    const handleView = (item: User) => {
        setViewItem(item);
        setEditingItem(null);
        setIsAddingNew(false);
    };
    const handleEdit = (item: User) => {
        setEditingItem(item);
        setViewItem(null);
        setIsAddingNew(false);
    };
    const handleDelete = (item: User) => {
        if (window.confirm(`Are you sure you want to delete user ${item.username}?`)) {
            setData(d => d.filter(i => i.id !== item.id));
        }
    };
    const handleAddNew = () => {
        setIsAddingNew(true);
        setEditingItem({
            id: `U${Date.now()}`,
            username: '',
            email: '',
            role: 'Operator',
            lastLogin: 'Never',
            status: 'Active',
        });
        setViewItem(null);
    };

    const handleSave = (updatedItem: User) => {
        if (isAddingNew) {
            setData(prev => [{ ...updatedItem, lastLogin: new Date().toISOString().replace('T', ' ').substring(0, 16) }, ...prev]);
        } else {
            setData(prev => prev.map(item => item.id === updatedItem.id ? updatedItem : item));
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

        return (
            <div className="animate-fade-in relative bg-white text-primary p-8 rounded-3xl overflow-hidden shadow-2xl border border-medium">
                <FuturisticCircleBgLightIcon className="absolute top-0 left-0 w-full h-full opacity-20 z-0" />
                <div className="relative z-10 space-y-8">
                    <div className="flex justify-between items-center">
                        <h3 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-accent to-primary">User Details</h3>
                        <button onClick={() => setViewItem(null)} className="bg-slate-100 border border-slate-300 text-slate-700 font-bold py-2 px-6 rounded-lg hover:bg-slate-200 hover:border-slate-400 transition-all duration-200">&larr; Back to List</button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <DetailField label="User ID"><TextValue>{viewItem.id}</TextValue></DetailField>
                        <DetailField label="Username"><TextValue>{viewItem.username}</TextValue></DetailField>
                        <DetailField label="Email"><TextValue>{viewItem.email}</TextValue></DetailField>
                        <DetailField label="Role"><TextValue>{viewItem.role}</TextValue></DetailField>
                        <DetailField label="Last Login"><TextValue>{viewItem.lastLogin}</TextValue></DetailField>
                        <DetailField label="Status">
                             <span className={`px-3 py-1.5 text-sm font-bold rounded-full inline-block ${
                                viewItem.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                            }`}>{viewItem.status}</span>
                        </DetailField>
                    </div>
                </div>
            </div>
        );
    };

    const renderActions = (item: User) => (
        <div className="flex items-center justify-end space-x-2">
            <button onClick={() => handleView(item)} className="p-2 text-sky-500 hover:text-sky-600"><ViewIcon className="w-5 h-5"/></button>
            <button onClick={() => handleEdit(item)} className="p-2 text-amber-500 hover:text-amber-600"><EditIcon className="w-5 h-5"/></button>
            <button onClick={() => handleDelete(item)} className="p-2 text-red-500 hover:text-red-600"><DeleteIcon className="w-5 h-5"/></button>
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
    
    const mainContent = viewItem ? renderDetailView() : (editingItem || isAddingNew) ? <UserEditForm item={editingItem!} onSave={handleSave} onCancel={handleCancel} isAddingNew={isAddingNew} /> : null;

    return (
        <ManagementPage
            title="Users"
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

export default UserManagement;