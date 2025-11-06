import React from 'react';

interface DashboardCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  change?: string;
  changeType?: 'increase' | 'decrease';
}

const DashboardCard: React.FC<DashboardCardProps> = ({ title, value, icon, change, changeType }) => {
  const changeColor = changeType === 'increase' ? 'text-green-500' : 'text-red-500';

  return (
    <div className="bg-white border border-medium rounded-2xl shadow-lg p-6 flex items-center justify-between">
      <div>
        <p className="text-light text-sm font-medium">{title}</p>
        <p className="text-4xl font-bold text-primary mt-1">{value}</p>
        {change && (
          <p className={`text-xs mt-2 font-medium ${changeColor}`}>
            {change}
          </p>
        )}
      </div>
      <div className="bg-accent-light p-4 rounded-full text-accent-hover">
        {icon}
      </div>
    </div>
  );
};

export default DashboardCard;