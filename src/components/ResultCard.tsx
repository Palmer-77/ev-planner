import React from 'react';
import { CalculationResult } from '@/types';
import { Battery, Zap, AlertTriangle, Calendar } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface ResultCardProps {
  result: CalculationResult | null;
}

export const ResultCard: React.FC<ResultCardProps> = ({ result }) => {
  const { t } = useLanguage();

  if (!result) return null;

  const isLowBattery = result.remainingBattery < 20;

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Energy Consumption */}
        <div className="bg-blue-50 p-4 rounded-xl space-y-2">
          <div className="flex items-center gap-2 text-blue-700">
            <Zap className="w-5 h-5" />
            <span className="font-medium">{t('estimatedConsumption')}</span>
          </div>
          <p className="text-3xl font-bold text-blue-900">
            {result.energyConsumed.toFixed(1)} <span className="text-lg font-normal">{t('kWh')}</span>
          </p>
          <p className="text-sm text-blue-600">
            {t('batteryUsed')}: {result.batteryPercentageUsed.toFixed(1)}%
          </p>
        </div>

        {/* Remaining Battery / Days */}
        <div className={`p-4 rounded-xl space-y-2 ${isLowBattery ? 'bg-red-50' : 'bg-green-50'}`}>
          <div className={`flex items-center gap-2 ${isLowBattery ? 'text-red-700' : 'text-green-700'}`}>
            {result.daysPerCharge ? (
              <Calendar className="w-5 h-5" />
            ) : (
              <Battery className="w-5 h-5" />
            )}
            <span className="font-medium">
              {result.daysPerCharge ? t('daysPerCharge') : t('remainingBattery')}
            </span>
          </div>
          
          <p className={`text-3xl font-bold ${isLowBattery ? 'text-red-900' : 'text-green-900'}`}>
            {result.daysPerCharge 
              ? `${result.daysPerCharge.toFixed(1)} ${t('days')}`
              : `${result.remainingBattery.toFixed(1)}%`
            }
          </p>
          
          {!result.daysPerCharge && (
            <p className={`text-sm ${isLowBattery ? 'text-red-600' : 'text-green-600'}`}>
              {t('remainingRange')}: ~{result.remainingRange.toFixed(0)} {t('km')}
            </p>
          )}
        </div>
      </div>

      {/* Warning Message */}
      {isLowBattery && (
        <div className="mt-4 p-3 bg-red-100 text-red-700 rounded-lg flex items-center gap-2 text-sm font-medium">
          <AlertTriangle className="w-4 h-4" />
          {t('chargeWarning')}
        </div>
      )}
    </div>
  );
};
