'use client';

import React, { useState, useEffect } from 'react';
import { Car, MapPin, Battery, Settings, Info, Zap } from 'lucide-react';
import { EVModel } from '@/types';
import { useLanguage } from '@/contexts/LanguageContext';

interface CalculatorFormProps {
  onCalculate: (
    modelId: string,
    distance: number,
    isRoutine: boolean,
    initialBattery: number
  ) => void;
  externalDistance?: number;
  evModels: EVModel[];
}

export const CalculatorForm: React.FC<CalculatorFormProps> = ({
  onCalculate,
  externalDistance,
  evModels,
}) => {
  const { t } = useLanguage();
  const [selectedModel, setSelectedModel] = useState<string>(evModels[0]?.id || '');
  const [distance, setDistance] = useState<string>('');
  const [isRoutine, setIsRoutine] = useState<boolean>(false);
  const [initialBattery, setInitialBattery] = useState<string>('100');

  // Sync external distance (from map) to local state
  useEffect(() => {
    if (externalDistance !== undefined && externalDistance > 0) {
      setDistance(externalDistance.toString());
    }
  }, [externalDistance]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedModel && distance) {
      onCalculate(
        selectedModel,
        parseFloat(distance),
        isRoutine,
        parseFloat(initialBattery)
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-6 rounded-2xl shadow-lg space-y-6 border border-gray-100"
    >
      {/* EV Model Selection */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          {t('selectModel')}
        </label>
        <div className="relative">
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="w-full p-3 pl-10 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none appearance-none transition-all"
          >
            {evModels.map((model) => (
              <option key={model.id} value={model.id}>
                {model.brand} {model.model} ({model.batteryCapacity} kWh)
              </option>
            ))}
          </select>
          <Car className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        </div>
      </div>

      {/* Trip Type Toggle */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          {t('tripType')}
        </label>
        <div className="flex p-1 bg-gray-100 rounded-xl">
          <button
            type="button"
            onClick={() => setIsRoutine(false)}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
              !isRoutine
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t('oneWay')}
          </button>
          <button
            type="button"
            onClick={() => setIsRoutine(true)}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
              isRoutine
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t('commute')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Distance Input */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            {isRoutine ? t('dailyDistance') : t('distance')}
          </label>
          <div className="relative">
            <input
              type="number"
              value={distance}
              onChange={(e) => setDistance(e.target.value)}
              placeholder="0"
              className="w-full p-3 pl-10 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              required
            />
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">
              {t('km')}
            </span>
          </div>
        </div>

        {/* Initial Battery Input (Only for One-way) */}
        {!isRoutine && (
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              {t('initialBattery')}
            </label>
            <div className="relative">
              <input
                type="number"
                value={initialBattery}
                onChange={(e) => setInitialBattery(e.target.value)}
                max="100"
                min="0"
                className="w-full p-3 pl-10 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              />
              <Battery className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">
                %
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2"
      >
        <Zap className="w-5 h-5" />
        {t('calculate')}
      </button>
    </form>
  );
};
