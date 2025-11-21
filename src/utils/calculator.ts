import { EVModel } from '@/types';

interface TripResult {
  energyUsed: number; // kWh
  batteryPercentageUsed: number; // %
  remainingBattery: number; // %
  remainingRange: number; // km
  isPossible: boolean;
}

export const calculateTrip = (
  ev: EVModel,
  distance: number, // km
  startBatteryPercentage: number = 100,
  adjustmentFactor: number = 1.0 // 1.0 = normal, 1.1 = +10% consumption (e.g. highway/hills)
): TripResult => {
  // Energy Used = Distance * Efficiency * Adjustment
  // Efficiency is in Wh/km, convert to kWh/km by dividing by 1000
  const energyUsedKwh = (distance * ev.efficiency * adjustmentFactor) / 1000;

  const batteryPercentageUsed = (energyUsedKwh / ev.batteryCapacity) * 100;
  const remainingBattery = startBatteryPercentage - batteryPercentageUsed;
  
  // Calculate remaining range based on current efficiency
  // Remaining Capacity (kWh) = Total Capacity * (Remaining % / 100)
  // Remaining Range = Remaining Capacity / (Efficiency * Adjustment / 1000)
  const remainingCapacityKwh = ev.batteryCapacity * (remainingBattery / 100);
  const adjustedEfficiencyKwhPerKm = (ev.efficiency * adjustmentFactor) / 1000;
  const remainingRange = remainingCapacityKwh / adjustedEfficiencyKwhPerKm;

  return {
    energyUsed: parseFloat(energyUsedKwh.toFixed(2)),
    batteryPercentageUsed: parseFloat(batteryPercentageUsed.toFixed(2)),
    remainingBattery: parseFloat(remainingBattery.toFixed(2)),
    remainingRange: parseFloat(remainingRange.toFixed(2)),
    isPossible: remainingBattery >= 0,
  };
};

export const calculateDaysPerCharge = (
  ev: EVModel,
  dailyDistance: number, // km (round trip)
  usableBatteryPercentage: number = 80 // e.g. 80% (using 90% down to 10%)
): number => {
  // Usable Energy = Total Capacity * (Usable % / 100)
  const usableEnergyKwh = ev.batteryCapacity * (usableBatteryPercentage / 100);
  
  // Real World Range = Usable Energy / (Efficiency / 1000)
  const realWorldRange = usableEnergyKwh / (ev.efficiency / 1000);
  
  // Days = Real World Range / Daily Distance
  const days = realWorldRange / dailyDistance;
  
  return parseFloat(days.toFixed(1));
};
