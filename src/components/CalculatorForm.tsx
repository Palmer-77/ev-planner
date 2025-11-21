'use client';

import React, { useState, useEffect } from 'react';
import { evModels } from '@/data/ev-models';
import { EVModel } from '@/types';
import { Car, MapPin, Battery, Settings, Info } from 'lucide-react';

interface CalculatorFormProps {
  onCalculate: (
    ev: EVModel,
    distance: number,
    battery: number,
    isRoutine: boolean,
    dailyDistance: number
  ) => void;
  externalDistance?: number;
}

export const CalculatorForm: React.FC<CalculatorFormProps> = ({ onCalculate, externalDistance }) => {
  const [selectedCarId, setSelectedCarId] = useState<string>(evModels[0].id);
  const [distance, setDistance] = useState<number>(100);
  const [batteryLevel, setBatteryLevel] = useState<number>(100);
  const [isRoutine, setIsRoutine] = useState<boolean>(false);
  const [dailyDistance, setDailyDistance] = useState<number>(40);

  const selectedCar = evModels.find((c) => c.id === selectedCarId) || evModels[0];

  // Update local distance when externalDistance changes
  useEffect(() => {
    if (externalDistance !== undefined) {
      setDistance(externalDistance);
    }
  }, [externalDistance]);

  useEffect(() => {
    onCalculate(selectedCar, distance, batteryLevel, isRoutine, dailyDistance);
  }, [selectedCar, distance, batteryLevel, isRoutine, dailyDistance, onCalculate]);

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
      <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        <Settings className="w-6 h-6 text-blue-600" />
        Trip Settings
      </h2>

      <div className="space-y-6">
        {/* Car Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
            <Car className="w-4 h-4" />
            Select EV Model
          </label>
          <select
            value={selectedCarId}
            onChange={(e) => setSelectedCarId(e.target.value)}
            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
          >
            {evModels.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.brand} {ev.model} ({ev.batteryCapacity} kWh)
              </option>
            ))}
          </select>
          <div className="mt-2 text-xs text-gray-500 flex items-center gap-1">
            <Info className="w-3 h-3" />
            Efficiency: {selectedCar.efficiency} Wh/km | WLTP Range: {selectedCar.rangeWLTP} km
          </div>
        </div>

        {/* Mode Toggle */}
        <div className="flex items-center p-1 bg-gray-100 rounded-lg">
          <button
            onClick={() => setIsRoutine(false)}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
              !isRoutine ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            One-way Trip
          </button>
          <button
            onClick={() => setIsRoutine(true)}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
              isRoutine ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Routine Commute
          </button>
        </div>

        {/* Distance Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            {isRoutine ? 'Daily Distance (Round Trip)' : 'Trip Distance'} (km)
          </label>
          <input
            type="number"
            min="1"
            value={isRoutine ? dailyDistance : distance}
            onChange={(e) =>
              isRoutine
                ? setDailyDistance(Number(e.target.value))
                : setDistance(Number(e.target.value))
            }
            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <input
            type="range"
            min="1"
            max="1000"
            value={isRoutine ? dailyDistance : distance}
            onChange={(e) =>
              isRoutine
                ? setDailyDistance(Number(e.target.value))
                : setDistance(Number(e.target.value))
            }
            className="w-full mt-2 accent-blue-600"
          />
        </div>

        {/* Battery Level (Only for Trip) */}
        {!isRoutine && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
              <Battery className="w-4 h-4" />
              Starting Battery (%)
            </label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min="1"
                max="100"
                value={batteryLevel}
                onChange={(e) => setBatteryLevel(Number(e.target.value))}
                className="flex-1 accent-green-600"
              />
              <span className="text-lg font-bold text-gray-900 w-12 text-right">
                {batteryLevel}%
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
