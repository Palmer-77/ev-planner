
'use client';

import React, { useState, useEffect } from 'react';
import { CalculatorForm } from '@/components/CalculatorForm';
import { ResultCard } from '@/components/ResultCard';
import { MapDisplay } from '@/components/MapDisplay';
import { calculateTrip, calculateDaysPerCharge } from '@/utils/calculator';
import { CalculationResult, EVModel } from '@/types';
import { Zap } from 'lucide-react';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { useLanguage } from '@/contexts/LanguageContext';
import Link from 'next/link';

export default function Home() {
  const { t } = useLanguage();
  const [evModels, setEvModels] = useState<EVModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [mapDistance, setMapDistance] = useState<number>(0);

  const [tripDetails, setTripDetails] = useState<{
    start: string;
    end: string;
    distance: number;
    model: string;
  } | undefined>(undefined);

  // Fetch EV models from database API
  useEffect(() => {
    async function fetchModels() {
      try {
        const response = await fetch('/api/ev-models');
        const data = await response.json();
        
        if (data.success && data.models) {
          // Transform database models to EVModel format
          const transformedModels: EVModel[] = data.models.flatMap((dbModel: any) =>
            dbModel.variants.map((variant: any) => ({
              id: `${dbModel.make}-${dbModel.model}-${variant.variantName}`.toLowerCase().replace(/\s+/g, '-'),
              brand: dbModel.make,
              model: `${dbModel.model} - ${variant.variantName}`,
              year: parseInt(dbModel.modelYear),
              batteryCapacity: parseFloat(variant.batteryCapacityUsable),
              efficiency: parseFloat(variant.consumptionWhPerKm),
              rangeWLTP: variant.wltpRangeKm ? parseFloat(variant.wltpRangeKm) : (variant.nedcRangeKm ? parseFloat(variant.nedcRangeKm) : 0),
              chargingRateAC: parseFloat(variant.maxAcChargeKw),
              chargingRateDC: parseFloat(variant.maxDcChargeKw),
              imageUrl: '',
            }))
          );
          setEvModels(transformedModels);
        }
      } catch (error) {
        console.error('Failed to fetch EV models:', error);
        setEvModels([]);
      } finally {
        setLoading(false);
      }
    }
    
    fetchModels();
  }, []);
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
            <Link href="/" className="hover:text-blue-600 transition-colors">{t('nav.calculator')}</Link>
            <a href="#" className="hover:text-blue-600 transition-colors">{t('nav.stations')}</a>
            <Link href="/ev-database" className="hover:text-blue-600 transition-colors">{t('nav.ev_database')}</Link>
            <LanguageSwitcher />
          </nav>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Calculator & Results */}
          <div className="lg:col-span-5 space-y-6">
            {loading ? (
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-8 border border-gray-100">
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                  <p className="ml-4 text-gray-600">Loading EV models...</p>
                </div>
              </div>
            ) : (
              <CalculatorForm 
                onCalculate={handleCalculate} 
                externalDistance={mapDistance}
                evModels={evModels}
              />
            )}
            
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
