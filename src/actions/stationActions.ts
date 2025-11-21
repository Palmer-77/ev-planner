'use server';

import { db } from '@/db';
import { chargingStations, NewChargingStation } from '@/db/schema';
import { RapidAPIStation } from '@/types/rapidapi';
import { fetchStationsFromRapidAPI } from '@/services/rapidapi';
import { eq } from 'drizzle-orm';

/**
 * Sync charging stations from RapidAPI to database
 * Prevents duplicates by checking station_id
 */
export async function syncStationsFromAPI(params: {
  lat: number;
  lng: number;
  radius?: number;
}) {
  try {
    const stations = await fetchStationsFromRapidAPI(params);
    
    let inserted = 0;
    let updated = 0;
    let skipped = 0;

    for (const station of stations) {
      const stationData: NewChargingStation = {
        stationId: station.id,
        name: station.station_name,
        address: station.street_address || null,
        city: station.city || null,
        state: station.state || null,
        zip: station.zip || null,
        country: station.country || 'US',
        latitude: station.latitude.toString(),
        longitude: station.longitude.toString(),
        accessType: station.access_code || null,
        evNetwork: station.ev_network || null,
        connectorTypes: station.ev_connector_types || null,
        ownerType: station.owner_type_code || null,
        rawData: station,
      };

      try {
        // Check if station already exists
        const existing = await db
          .select()
          .from(chargingStations)
          .where(eq(chargingStations.stationId, station.id))
          .limit(1);

        if (existing.length > 0) {
          // Update existing station
          await db
            .update(chargingStations)
            .set({
              ...stationData,
              updatedAt: new Date(),
            })
            .where(eq(chargingStations.stationId, station.id));
          updated++;
        } else {
          // Insert new station
          await db.insert(chargingStations).values(stationData);
          inserted++;
        }
      } catch (error) {
        console.error(`Failed to process station ${station.id}:`, error);
        skipped++;
      }
    }

    return {
      success: true,
      inserted,
      updated,
      skipped,
      total: stations.length,
    };
  } catch (error) {
    console.error('Failed to sync stations:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Get all charging stations from database
 */
export async function getAllStations() {
  try {
    const stations = await db.select().from(chargingStations);
    return { success: true, stations };
  } catch (error) {
    console.error('Failed to get stations:', error);
    return { success: false, error: 'Failed to fetch stations' };
  }
}

/**
 * Get stations within a bounding box
 */
export async function getStationsInArea(params: {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}) {
  try {
    // Note: For production, you'd want to use PostGIS for efficient geo queries
    // For now, we'll fetch all and filter in memory
    const allStations = await db.select().from(chargingStations);
    
    const filtered = allStations.filter(station => {
      const lat = parseFloat(station.latitude);
      const lng = parseFloat(station.longitude);
      return lat >= params.minLat && lat <= params.maxLat &&
             lng >= params.minLng && lng <= params.maxLng;
    });

    return { success: true, stations: filtered };
  } catch (error) {
    console.error('Failed to get stations in area:', error);
    return { success: false, error: 'Failed to fetch stations' };
  }
}
