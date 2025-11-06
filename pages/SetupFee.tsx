import React, { useState } from 'react';
import { mockFeeSetups } from '../data/mockData';
import type { FeeSetup } from '../types';
import { FuturisticCircleBgLightIcon } from '../components/icons/Icons';

const SetupFee: React.FC = () => {
  const [fees, setFees] = useState<FeeSetup[]>(mockFeeSetups);

  const handleFieldChange = (id: string, field: keyof FeeSetup, value: string) => {
    const numericValue = parseInt(value, 10);
    if (!isNaN(numericValue) && numericValue >= 0) {
      setFees(currentFees =>
        currentFees.map(fee =>
          fee.id === id ? { ...fee, [field]: numericValue } : fee
        )
      );
    }
  };
  
  const handleSave = () => {
    // In a real app, this would be an API call
    alert('Fees saved successfully!');
    console.log('Updated fees:', fees);
  }

  return (
    <div className="relative bg-white border border-medium p-8 rounded-2xl shadow-lg overflow-hidden">
      <FuturisticCircleBgLightIcon className="absolute top-0 left-0 w-full h-full opacity-20 z-0" />
      <div className="relative z-10">
        <div className="flex justify-between items-center mb-6">
            <h3 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-accent to-primary">Setup Parking Fees</h3>
            <button
              onClick={handleSave}
              className="bg-gradient-to-r from-accent to-primary text-white font-bold py-2 px-6 rounded-lg hover:from-accent-hover hover:to-accent focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent transition-all duration-200 shadow-lg hover:shadow-indigo-300/50"
            >
              Save Changes
            </button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-left text-slate-600">
            <thead className="text-xs text-primary uppercase bg-transparent">
              <tr>
                <th scope="col" className="px-6 py-3 font-semibold">Parking Type</th>
                <th scope="col" className="px-6 py-3 font-semibold">Fee Per Hour (Rp)</th>
                <th scope="col" className="px-6 py-3 font-semibold">Injury Time (Minutes)</th>
              </tr>
            </thead>
            <tbody>
              {fees.map(fee => (
                <tr key={fee.id} className="border-b border-medium">
                  <td className="px-6 py-4 font-medium text-primary">{fee.parkingType}</td>
                  <td className="px-6 py-4">
                    <input
                      type="number"
                      value={fee.feePerHour}
                      onChange={(e) => handleFieldChange(fee.id, 'feePerHour', e.target.value)}
                      className="w-40 px-3 py-2 text-primary bg-input-bg border border-medium rounded-md focus:outline-none focus:ring-2 focus:ring-accent"
                      min="0"
                    />
                  </td>
                  <td className="px-6 py-4">
                    <input
                      type="number"
                      value={fee.injuryTimeMinutes}
                      onChange={(e) => handleFieldChange(fee.id, 'injuryTimeMinutes', e.target.value)}
                      className="w-40 px-3 py-2 text-primary bg-input-bg border border-medium rounded-md focus:outline-none focus:ring-2 focus:ring-accent"
                      min="0"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SetupFee;