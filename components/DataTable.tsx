import React from 'react';

// A helper type for sort configuration
export type SortConfig<T> = {
  key: keyof T;
  direction: 'ascending' | 'descending';
} | null;

// Column definition
export interface ColumnDef<T> {
  accessorKey: keyof T;
  header: string;
  cell: (info: T) => React.ReactNode;
}

interface DataTableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  sortConfig: SortConfig<T>;
  setSortConfig: (config: SortConfig<T>) => void;
  renderActions: (item: T) => React.ReactNode;
}

const DataTable = <T extends { id: string }>(
    { data, columns, sortConfig, setSortConfig, renderActions }: DataTableProps<T>
) => {
  const requestSort = (key: keyof T) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const getSortIndicator = (key: keyof T) => {
    if (!sortConfig || sortConfig.key !== key) {
      return null;
    }
    return sortConfig.direction === 'ascending' ? ' ▲' : ' ▼';
  };
  
  return (
    <div className="overflow-x-auto bg-white border border-medium rounded-2xl shadow-lg">
      <table className="min-w-full text-sm text-left text-slate-600">
        <thead className="text-xs text-primary uppercase bg-transparent">
          <tr>
            {columns.map((column) => (
              <th
                key={String(column.accessorKey)}
                scope="col"
                className="px-6 py-3 cursor-pointer font-semibold"
                onClick={() => requestSort(column.accessorKey)}
              >
                {column.header}
                {getSortIndicator(column.accessorKey)}
              </th>
            ))}
            <th scope="col" className="px-6 py-3 text-right font-semibold">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {data.length > 0 ? (
            data.map((item) => (
              <tr key={item.id} className="border-b border-medium hover:bg-slate-50">
                {columns.map((column) => (
                  <td key={String(column.accessorKey)} className="px-6 py-4">
                    {column.cell(item)}
                  </td>
                ))}
                <td className="px-6 py-4 text-right">
                  {renderActions(item)}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columns.length + 1} className="text-center py-8">
                No records found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;