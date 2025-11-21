import React, { useState } from 'react';
import { CalculationResult } from '@/types';
import { Battery, Zap, Clock, Navigation, Save, Calendar, AlertTriangle } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { saveTrip } from '@/actions/tripActions';

interface ResultCardProps {
  result: CalculationResult;
  tripDetails?: {
    start: string;
    end: string;
    distance: number;
    model: string;
  };
}

export const ResultCard: React.FC<ResultCardProps> = ({ result, tripDetails }) => {
  const { t } = useLanguage();
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleSave = async () => {
    if (!tripDetails) return;
    
    setIsSaving(true);
    setSaveStatus('idle');
    
    const response = await saveTrip({
      startLocation: tripDetails.start,
      endLocation: tripDetails.end,
      distanceKm: tripDetails.distance.toString(),
      carModel: tripDetails.model,
      energyUsedKwh: result.energyConsumed.toFixed(2),
    });

    setIsSaving(false);
    if (response.success) {
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } else {
      setSaveStatus('error');
    }
  };

  const isLowBattery = result.remainingBattery < 20;

  const getButtonClass = () => {
    if (saveStatus === 'success') return 'bg-green-100 text-green-700';
    if (saveStatus === 'error') return 'bg-red-100 text-red-700';
    return 'bg-gray-100 hover:bg-gray-200 text-gray-700';
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          <Zap className="w-6 h-6 text-yellow-500 fill-current" />
          {t('estimatedConsumption')}
        </h2>
        {tripDetails && (
          <button
            onClick={handleSave}
            disabled={isSaving || saveStatus === 'success'}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${getButtonClass()}`}
          >
            <Save className="w-4 h-4" />
            {isSaving ? 'Saving...' : saveStatus === 'success' ? 'Saved!' : 'Save Trip'}
          </button>
        )}
      </div>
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
