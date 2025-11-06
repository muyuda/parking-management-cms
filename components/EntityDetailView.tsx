import React from 'react';

interface DetailField {
  label: string;
  value: React.ReactNode;
}

interface EntityDetailViewProps {
  title: string;
  fields: DetailField[];
  onBack: () => void;
}

const EntityDetailView: React.FC<EntityDetailViewProps> = ({ title, fields, onBack }) => {
  return (
    <div className="bg-secondary p-8 rounded-2xl shadow-md animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-2xl font-bold text-primary">{title}</h3>
        <button
          onClick={onBack}
          className="bg-slate-200 text-primary font-bold py-2 px-4 rounded-lg hover:bg-slate-300 transition-colors duration-200"
        >
          &larr; Back to List
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {fields.map((field, index) => (
          <div key={index} className="bg-slate-50 p-4 rounded-lg border border-slate-200">
            <p className="text-sm text-light">{field.label}</p>
            <p className="text-lg font-semibold text-primary mt-1">{field.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EntityDetailView;