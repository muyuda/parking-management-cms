import React from 'react';
import { PlusIcon, ExportIcon } from './icons/Icons';

interface ManagementPageProps<T> {
  title: string;
  data: T[];
  columns: any[]; // Simplified for genericity
  renderTable: () => React.ReactNode;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  onAddNew?: () => void;
  onExport?: () => void;
  children?: React.ReactNode;
}

const ManagementPage = <T,>({
  title,
  renderTable,
  searchTerm,
  setSearchTerm,
  onAddNew,
  onExport,
  children
}: ManagementPageProps<T>) => {
  return (
    <div className="space-y-6">
      {/* Detail/Form view can be passed as children */}
      {children}
      
      {/* List view */}
      <div className={`${children ? 'hidden' : 'block'}`}>
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
          <div className="relative">
            <input
              type="text"
              placeholder={`Search in ${title.toLowerCase()}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full md:w-80 pl-4 pr-4 py-2 text-primary bg-white border border-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>
          <div className="flex items-center space-x-2">
            {onExport && (
              <button
                onClick={onExport}
                className="flex items-center bg-gradient-to-r from-green-500 to-green-400 text-white font-bold py-2 px-4 rounded-lg hover:from-green-600 hover:to-green-500 transition-all duration-200 shadow-lg hover:shadow-green-300/50"
              >
                <ExportIcon className="w-5 h-5 mr-2" />
                Export CSV
              </button>
            )}
            {onAddNew && (
              <button
                onClick={onAddNew}
                className="flex items-center bg-gradient-to-r from-accent to-primary text-white font-bold py-2 px-4 rounded-lg hover:from-accent-hover hover:to-accent transition-all duration-200 shadow-lg hover:shadow-indigo-300/50"
              >
                <PlusIcon className="w-5 h-5 mr-2" />
                Add New
              </button>
            )}
          </div>
        </div>
        {renderTable()}
      </div>
    </div>
  );
};

export default ManagementPage;