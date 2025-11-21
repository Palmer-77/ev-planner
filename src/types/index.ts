export interface EVModel {
  id: string;
  brand: string;
  model: string;
  year: number;
  batteryCapacity: number; // kWh
  efficiency: number; // Wh/km
  rangeWLTP: number; // km
  chargingRateAC: number; // kW
  chargingRateDC: number; // kW
  imageUrl?: string;
}

export interface ChargingStation {
  id: string;
  name: string;
  provider: string;
  latitude: number;
  longitude: number;
  connectors: {
    type: 'CCS2' | 'Type 2' | 'CHAdeMO';
    power: number; // kW
    status: 'Available' | 'Occupied' | 'Offline';
  }[];
}

export interface CalculationResult {
  energyConsumed: number;
  batteryPercentageUsed: number;
  remainingBattery: number;
  remainingRange: number;
  daysPerCharge?: number;
}
