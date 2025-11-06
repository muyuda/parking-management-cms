import React, { useState, useMemo } from 'react';
import type { Role } from '../types';
import { mockRoles } from '../data/mockData';
import DataTable, { SortConfig, ColumnDef } from '../components/DataTable';
import ManagementPage from '../components/ManagementPage';
import { ViewIcon, EditIcon, DeleteIcon, FuturisticCircleBgLightIcon } from '../components/icons/Icons';

const allPermissions = {
    "Dashboard": ["view_dashboard"],
    "Parking": ["view_parking_activity", "edit_parking_activity"],
    "Members": ["view_members", "create_member", "edit_member", "delete_member"],
    "Cards": ["view_cards", "create_card", "edit_card"],
    "Master Data": ["manage_parking_fees", "manage_membership_fees"],
    "Accounts": ["view_users", "create_user", "edit_user", "delete_user", "view_roles", "create_role", "edit_role", "delete_role"],
};

const RoleEditForm = ({ item, onSave, onCancel, isAddingNew }: { item: Role, onSave: (item: Role) => void, onCancel: () => void, isAddingNew: boolean }) => {
    const [formState, setFormState] = useState(item);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormState(prev => ({ ...prev, [name]: value }));
    };

    const handlePermissionChange = (permission: string, isChecked: boolean) => {
        setFormState(prev => {
            const newPermissions = isChecked
                ? [...prev.permissions, permission]
                : prev.permissions.filter(p => p !== permission);
            return { ...prev, permissions: newPermissions };
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formState);
    };

    const inputClasses = "w-full px-4 py-3 text-primary bg-input-bg border border-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition-all duration-300";
    const labelClasses = "block text-primary text-sm font-bold mb-2";
    const sectionTitleClasses = "text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-accent-hover to-accent pb-2";

    return (
        <div className="relative bg-white p-8 rounded-3xl shadow-2xl border border-medium overflow-hidden animate-fade-in">
            <FuturisticCircleBgLightIcon className="absolute top-0 left-0 w-full h-full opacity-20 z-0" />
            <div className="relative z-10">
                <h3 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-accent to-primary mb-8">
                    {isAddingNew ? 'Add New Role' : `Editing Role: ${item.name}`}
                </h3>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div><label className={labelClasses}>Role Name</label><input type="text" name="name" value={formState.name} onChange={handleChange} className={inputClasses} required /></div>
                        <div><label className={labelClasses}>Description</label><input type="text" name="description" value={formState.description} onChange={handleChange} className={inputClasses} required /></div>
                    </div>

                    <div>
                        <h4 className={sectionTitleClasses}>Permissions</h4>
                        <div className="mt-4 space-y-4">
                            {Object.entries(allPermissions).map(([groupName, permissions]) => (
                                <div key={groupName} className="p-4 bg-slate-50 border border-medium rounded-lg">
                                    <h5 className="font-bold text-primary mb-2">{groupName}</h5>
                                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-2">
                                        {permissions.map(permission => (
                                            <label key={permission} className="flex items-center space-x-2 text-sm text-slate-700">
                                                <input
                                                    type="checkbox"
                                                    checked={formState.permissions.includes(permission)}
                                                    onChange={e => handlePermissionChange(permission, e.target.checked)}
                                                    className="rounded text-accent focus:ring-accent"
                                                />
                                                <span>{permission.replace(/_/g, ' ')}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            ))}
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

const RoleManagement: React.FC = () => {
    const [data, setData] = useState<Role[]>(mockRoles);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<SortConfig<Role>>(null);
    const [viewItem, setViewItem] = useState<Role | null>(null);
    const [editingItem, setEditingItem] = useState<Role | null>(null);
    const [isAddingNew, setIsAddingNew] = useState(false);

    const filteredData = useMemo(() => {
        let filtered = data.filter((item) =>
            Object.values(item).some((val) =>
                String(val).toLowerCase().includes(searchTerm.toLowerCase())
            )
        );

        if (sortConfig !== null) {
            filtered.sort((a, b) => {
                const valA = a[sortConfig.key];
                const valB = b[sortConfig.key];
                if (Array.isArray(valA) && Array.isArray(valB)) {
                    if (valA.length < valB.length) return sortConfig.direction === 'ascending' ? -1 : 1;
                    if (valA.length > valB.length) return sortConfig.direction === 'ascending' ? 1 : -1;
                    return 0;
                }
                if (valA < valB) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (valA > valB) return sortConfig.direction === 'ascending' ? 1 : -1;
                return 0;
            });
        }
        return filtered;
    }, [data, searchTerm, sortConfig]);

    const columns: ColumnDef<Role>[] = [
        { accessorKey: 'name', header: 'Role Name', cell: (info) => info.name },
        { accessorKey: 'description', header: 'Description', cell: (info) => info.description },
        { accessorKey: 'permissions', header: 'Permissions Count', cell: (info) => info.permissions.length },
    ];
    
    const handleView = (item: Role) => {
        setViewItem(item);
        setEditingItem(null);
        setIsAddingNew(false);
    };
    const handleEdit = (item: Role) => {
        setEditingItem(item);
        setViewItem(null);
        setIsAddingNew(false);
    };
    const handleDelete = (item: Role) => {
        if (window.confirm(`Are you sure you want to delete role ${item.name}?`)) {
            setData(d => d.filter(i => i.id !== item.id));
        }
    };
    const handleAddNew = () => {
        setIsAddingNew(true);
        setEditingItem({
            id: `R${Date.now()}`,
            name: '',
            description: '',
            permissions: [],
        });
        setViewItem(null);
    };
    
    const handleSave = (updatedItem: Role) => {
        if (isAddingNew) {
            setData(prev => [updatedItem, ...prev]);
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
                        <h3 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-accent to-primary">Role Details</h3>
                        <button onClick={() => setViewItem(null)} className="bg-slate-100 border border-slate-300 text-slate-700 font-bold py-2 px-6 rounded-lg hover:bg-slate-200 hover:border-slate-400 transition-all duration-200">&larr; Back to List</button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <DetailField label="Role ID"><TextValue>{viewItem.id}</TextValue></DetailField>
                       <DetailField label="Role Name"><TextValue>{viewItem.name}</TextValue></DetailField>
                       <div className="md:col-span-2">
                           <DetailField label="Description"><TextValue>{viewItem.description}</TextValue></DetailField>
                       </div>
                    </div>
                    
                    <div className="space-y-4">
                        <h4 className="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-accent-hover to-accent pb-2 border-b-2 border-medium">Permissions</h4>
                        <div className="p-4 bg-slate-50 border border-medium rounded-lg">
                            <div className="flex flex-wrap gap-2">
                                {viewItem.permissions.length > 0 ? viewItem.permissions.map(p => (
                                    <span key={p} className="bg-accent-light text-accent-hover text-xs font-medium px-2.5 py-1 rounded-full whitespace-nowrap">{p.replace(/_/g, ' ')}</span>
                                )) : <p className="text-light">No permissions assigned.</p>}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const renderActions = (item: Role) => (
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

    const mainContent = viewItem ? renderDetailView() : (editingItem || isAddingNew) ? <RoleEditForm item={editingItem!} onSave={handleSave} onCancel={handleCancel} isAddingNew={isAddingNew} /> : null;

    return (
        <ManagementPage
            title="Roles"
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

export default RoleManagement;