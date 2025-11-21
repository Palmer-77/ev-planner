import React from 'react';
import { Battery, Zap, Calendar, AlertTriangle } from 'lucide-react';

interface ResultCardProps {
  remainingBattery: number;
  remainingRange: number;
  energyUsed: number;
  daysPerCharge?: number;
  isPossible: boolean;
}

export const ResultCard: React.FC<ResultCardProps> = ({
  remainingBattery,
  remainingRange,
  energyUsed,
  daysPerCharge,
  isPossible,
}) => {
  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Calculation Results</h3>
      
      {!isPossible && (
        <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg flex items-center gap-2">
          <AlertTriangle className="w-5 h-5" />
          <span className="text-sm font-medium">Warning: Battery insufficient for this trip!</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Battery Status */}
        <div className={`p-4 rounded-xl ${isPossible ? 'bg-green-50 text-green-900' : 'bg-red-50 text-red-900'}`}>
          <div className="flex items-center gap-2 mb-2">
            <Battery className="w-5 h-5" />
            <span className="text-sm font-medium">Remaining Battery</span>
          </div>
          <div className="text-2xl font-bold">{remainingBattery}%</div>
          <div className="text-sm opacity-80">~{remainingRange} km range left</div>
        </div>

        {/* Energy Used */}
        <div className="p-4 rounded-xl bg-blue-50 text-blue-900">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-5 h-5" />
            <span className="text-sm font-medium">Energy Consumption</span>
          </div>
          <div className="text-2xl font-bold">{energyUsed} kWh</div>
          <div className="text-sm opacity-80">Estimated usage</div>
        </div>

        {/* Routine Commute (Optional) */}
        {daysPerCharge !== undefined && (
          <div className="p-4 rounded-xl bg-purple-50 text-purple-900 md:col-span-2">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-5 h-5" />
              <span className="text-sm font-medium">Routine Commute</span>
            </div>
            <div className="text-2xl font-bold">{daysPerCharge} Days</div>
            <div className="text-sm opacity-80">per full charge (based on daily distance)</div>
          </div>
        )}
      </div>
    </div>
  );
};
