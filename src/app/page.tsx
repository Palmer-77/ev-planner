
'use client';

import React, { useState } from 'react';
import { CalculatorForm } from '@/components/CalculatorForm';
import { ResultCard } from '@/components/ResultCard';
import { MapDisplay } from '@/components/MapDisplay';
import { evModels } from '@/data/ev-models';
import { calculateTrip, calculateDaysPerCharge } from '@/utils/calculator';
import { CalculationResult } from '@/types';
import { Zap } from 'lucide-react';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Home() {
  const { t } = useLanguage();
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [mapDistance, setMapDistance] = useState<number>(0);

  const handleCalculate = (
    modelId: string,
    distance: number,
    isRoutine: boolean,
    initialBattery: number
  ) => {
    const model = evModels.find((m) => m.id === modelId);
    if (!model) return;

    if (isRoutine) {
      // For routine, distance is daily distance
      const days = calculateDaysPerCharge(model, distance);
      setResult({
        energyConsumed: (distance * model.efficiency) / 1000, // Rough estimate for one day
        batteryPercentageUsed: ((distance * model.efficiency) / 1000 / model.batteryCapacity) * 100,
        remainingBattery: 100, // Not relevant for days calculation
        remainingRange: 0, // Not relevant
        daysPerCharge: days,
      });
    } else {
      // One-way trip
      const tripResult = calculateTrip(model, distance, initialBattery);
      setResult({
        energyConsumed: tripResult.energyUsed,
        batteryPercentageUsed: tripResult.batteryPercentageUsed,
        remainingBattery: tripResult.remainingBattery,
        remainingRange: tripResult.remainingRange,
        daysPerCharge: undefined,
      });
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 pb-12">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-blue-600">
            <Zap className="w-8 h-8 fill-current" />
            <h1 className="text-xl font-bold tracking-tight">{t('title')}</h1>
          </div>
          <nav className="hidden md:flex gap-6 text-sm font-medium text-gray-600">
            <a href="#" className="hover:text-blue-600 transition-colors">{t('nav.calculator')}</a>
            <a href="#" className="hover:text-blue-600 transition-colors">{t('nav.stations')}</a>
            <a href="#" className="hover:text-blue-600 transition-colors">{t('nav.ev_database')}</a>
            <LanguageSwitcher />
          </nav>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Calculator & Results */}
          <div className="lg:col-span-5 space-y-6">
            <CalculatorForm 
              onCalculate={handleCalculate} 
              externalDistance={mapDistance}
            />
            
            {result && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <ResultCard result={result} />
              </div>
            )}
          </div>

          {/* Right Column: Map */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-1">
              <MapDisplay onDistanceChange={setMapDistance} />
            </div>
            <div className="mt-4 p-4 bg-blue-50 rounded-xl text-sm text-blue-800">
              <p className="font-semibold mb-1">{t('proTip.title')}</p>
              <p dangerouslySetInnerHTML={{ __html: t('proTip.content') }} />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
