'use client';

import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Search, Battery, Zap, Gauge, Calendar } from 'lucide-react';
import Link from 'next/link';

interface EVVariant {
  id: string;
  modelId: number;
  variantName: string;
  batteryCapacityGross: string | null;
  batteryCapacityUsable: string;
  wltpRangeKm: string | null;
  nedcRangeKm: string | null;
  cltcRangeKm: string | null;
  consumptionWhPerKm: string;
  maxAcChargeKw: string;
  maxDcChargeKw: string;
  chargerPortType: string;
  imageUrl: string | null;
  isActive: string;
}

interface EVModel {
  id: number;
  make: string;
  model: string;
  market: string;
  modelYear: string;
  variants: EVVariant[];
}

export default function EVDatabasePage() {
  const { t } = useLanguage();
  const [models, setModels] = useState<EVModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function fetchEVModels() {
      try {
        const response = await fetch('/api/ev-models');
        const data = await response.json();
        
        if (data.success && data.models) {
          setModels(data.models);
        }
      } catch (error) {
        console.error('Failed to fetch EV models:', error);
      } finally {
        setLoading(false);
      }
    }
    
    fetchEVModels();
  }, []);

  // Filter models based on search query
  const filteredModels = models.filter((model) => {
    const query = searchQuery.toLowerCase();
    return (
      model.make.toLowerCase().includes(query) ||
      model.model.toLowerCase().includes(query) ||
      model.modelYear.includes(query)
    );
  });

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-blue-600 hover:text-blue-700 transition-colors">
            <Zap className="w-8 h-8 fill-current" />
            <h1 className="text-xl font-bold tracking-tight">EV Thailand</h1>
          </Link>
          <nav className="hidden md:flex gap-6 text-sm font-medium text-gray-600">
            <Link href="/" className="hover:text-blue-600 transition-colors">{t('nav.calculator')}</Link>
            <a href="#" className="hover:text-blue-600 transition-colors">{t('nav.stations')}</a>
            <Link href="/ev-database" className="text-blue-600 font-semibold">{t('nav.ev_database')}</Link>
          </nav>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Page Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            {t('evdb.title')}
          </h1>
          <p className="text-lg text-gray-600 mb-8">{t('evdb.subtitle')}</p>
          
          {/* Search Bar */}
          <div className="max-w-2xl mx-auto relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder={t('evdb.search')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-2xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none text-lg transition-all shadow-sm hover:shadow-md"
            />
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600"></div>
            <p className="ml-4 text-xl text-gray-600">{t('evdb.loading')}</p>
          </div>
        )}

        {/* Models Grid */}
        {!loading && filteredModels.length === 0 && (
          <div className="text-center py-20">
            <Battery className="w-20 h-20 text-gray-300 mx-auto mb-4" />
            <p className="text-xl text-gray-500">{t('evdb.noResults')}</p>
          </div>
        )}

        {!loading && filteredModels.length > 0 && (
          <div className="space-y-8">
            {filteredModels.map((model) => (
              <div
                key={model.id}
                className="bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100"
              >
                {/* Model Header */}
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-3xl font-bold">{model.make}</h2>
                      <p className="text-xl opacity-90 mt-1">{model.model}</p>
                    </div>
                    <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                      <Calendar className="w-5 h-5" />
                      <span className="font-semibold">{model.modelYear}</span>
                    </div>
                  </div>
                </div>

                {/* Variants */}
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
                    <Gauge className="w-5 h-5 text-blue-600" />
                    {t('evdb.specifications')} ({model.variants.length} {t('evdb.models')})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {model.variants.map((variant) => {
                      const range = variant.wltpRangeKm || variant.nedcRangeKm || variant.cltcRangeKm || '0';
                      
                      return (
                        <div
                          key={variant.id}
                          className="bg-gradient-to-br from-gray-50 to-blue-50 rounded-2xl p-5 border-2 border-gray-100 hover:border-blue-300 transition-all hover:shadow-md"
                        >
                          <h4 className="font-bold text-gray-800 mb-4 text-lg border-b border-gray-200 pb-2">
                            {variant.variantName}
                          </h4>
                          
                          <div className="space-y-3">
                            {/* Battery */}
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2 text-gray-600">
                                <Battery className="w-4 h-4 text-green-600" />
                                <span className="text-sm font-medium">{t('evdb.battery')}</span>
                              </div>
                              <span className="font-bold text-gray-800">{variant.batteryCapacityUsable} {t('kWh')}</span>
                            </div>

                            {/* Range */}
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2 text-gray-600">
                                <Gauge className="w-4 h-4 text-blue-600" />
                                <span className="text-sm font-medium">{t('evdb.range')}</span>
                              </div>
                              <span className="font-bold text-gray-800">{range} {t('km')}</span>
                            </div>

                            {/* AC Charging */}
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2 text-gray-600">
                                <Zap className="w-4 h-4 text-yellow-600" />
                                <span className="text-sm font-medium">{t('evdb.acCharging')}</span>
                              </div>
                              <span className="font-bold text-gray-800">{variant.maxAcChargeKw} kW</span>
                            </div>

                            {/* DC Charging */}
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2 text-gray-600">
                                <Zap className="w-4 h-4 text-purple-600 fill-current" />
                                <span className="text-sm font-medium">{t('evdb.dcCharging')}</span>
                              </div>
                              <span className="font-bold text-gray-800">{variant.maxDcChargeKw} kW</span>
                            </div>

                            {/* Efficiency */}
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2 text-gray-600">
                                <Gauge className="w-4 h-4 text-green-600" />
                                <span className="text-sm font-medium">{t('evdb.efficiency')}</span>
                              </div>
                              <span className="font-bold text-gray-800">{variant.consumptionWhPerKm} Wh/{t('km')}</span>
                            </div>

                            {/* Charger Port */}
                            <div className="mt-3 pt-3 border-t border-gray-200">
                              <span className="text-xs text-gray-500 font-medium">Port: </span>
                              <span className="text-xs font-semibold text-blue-600">{variant.chargerPortType}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
