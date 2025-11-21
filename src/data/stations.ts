import { ChargingStation } from '@/types';

export const stations: ChargingStation[] = [
  {
    id: 'st-001',
    name: 'PTT Station Vibhavadi',
    provider: 'PTT EV Station',
    latitude: 13.8282,
    longitude: 100.5591,
    connectors: [
      { type: 'CCS2', power: 120, status: 'Available' },
      { type: 'Type 2', power: 22, status: 'Available' },
    ],
  },
  {
    id: 'st-002',
    name: 'Central World Charging Station',
    provider: 'EA Anywhere',
    latitude: 13.7469,
    longitude: 100.5393,
    connectors: [
      { type: 'Type 2', power: 22, status: 'Occupied' },
      { type: 'Type 2', power: 22, status: 'Available' },
    ],
  },
  {
    id: 'st-003',
    name: 'Tesla Supercharger Central Rama 2',
    provider: 'Tesla',
    latitude: 13.6657,
    longitude: 100.4418,
    connectors: [
      { type: 'CCS2', power: 250, status: 'Available' },
      { type: 'CCS2', power: 250, status: 'Available' },
    ],
  },
  {
    id: 'st-004',
    name: 'PEA VOLTA Bangchak Bang Na',
    provider: 'PEA VOLTA',
    latitude: 13.6683,
    longitude: 100.6045,
    connectors: [
      { type: 'CCS2', power: 50, status: 'Offline' },
      { type: 'CHAdeMO', power: 50, status: 'Offline' },
    ],
  },
  {
    id: 'st-005',
    name: 'Mega Bangna Charging Station',
    provider: 'On-ion',
    latitude: 13.6466,
    longitude: 100.6802,
    connectors: [
      { type: 'Type 2', power: 11, status: 'Available' },
    ],
  },
];
