'use client';

import React, { useState, useCallback } from 'react';
import { CalculatorForm } from '@/components/CalculatorForm';
import { ResultCard } from '@/components/ResultCard';
import { MapDisplay } from '@/components/MapDisplay';
import { calculateTrip, calculateDaysPerCharge } from '@/utils/calculator';
import { EVModel } from '@/types';
import { Zap } from 'lucide-react';

export default function Home() {
  const [result, setResult] = useState<{
    remainingBattery: number;
    remainingRange: number;
    energyUsed: number;
    daysPerCharge?: number;
    isPossible: boolean;
  } | null>(null);
  
  const [mapDistance, setMapDistance] = useState<number | undefined>(undefined);

  const handleCalculate = useCallback(
    (
      ev: EVModel,
      distance: number,
      battery: number,
      isRoutine: boolean,
      dailyDistance: number
    ) => {
      if (isRoutine) {
        const days = calculateDaysPerCharge(ev, dailyDistance);
        // For routine, we also show a "sample" trip result for one day
        const tripResult = calculateTrip(ev, dailyDistance / 2, 100); // Assuming 100% start for calculation basis
        setResult({
          remainingBattery: tripResult.remainingBattery, // Not really relevant for routine but keeps type happy
          remainingRange: tripResult.remainingRange,
          energyUsed: tripResult.energyUsed,
          daysPerCharge: days,
          isPossible: true,
        });
      } else {
        const tripResult = calculateTrip(ev, distance, battery);
        setResult({
          ...tripResult,
          daysPerCharge: undefined,
        });
      }
    },
    []
  );

  return (
    <main className="min-h-screen bg-gray-50 pb-12">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-blue-600">
            <Zap className="w-8 h-8 fill-current" />
            <h1 className="text-xl font-bold tracking-tight">EV Planner TH</h1>
          </div>
          <nav className="hidden md:flex gap-6 text-sm font-medium text-gray-600">
            <a href="#" className="hover:text-blue-600 transition-colors">Calculator</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Stations</a>
            <a href="#" className="hover:text-blue-600 transition-colors">EV Database</a>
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
                <ResultCard {...result} />
              </div>
            )}
          </div>

          {/* Right Column: Map */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-1">
              <MapDisplay onDistanceChange={setMapDistance} />
            </div>
            <div className="mt-4 p-4 bg-blue-50 rounded-xl text-sm text-blue-800">
              <p className="font-semibold mb-1">💡 Pro Tip:</p>
              <p>
                Click on the map to set your <strong>Start</strong> and <strong>End</strong> points. 
                The distance will be automatically calculated (approx. driving distance) and applied to the calculator.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
