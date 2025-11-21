import { NextRequest, NextResponse } from 'next/server';
import { syncStationsFromAPI } from '@/actions/stationActions';

/**
 * API Route: POST /api/stations/sync
 * Syncs charging stations from RapidAPI to database
 * 
 * Body:
 * {
 *   "lat": 13.7563,
 *   "lng": 100.5018,
 *   "radius": 50
 * }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { lat, lng, radius } = body;

    if (!lat || !lng) {
      return NextResponse.json(
        { error: 'Missing required parameters: lat, lng' },
        { status: 400 }
      );
    }

    const result = await syncStationsFromAPI({
      lat: parseFloat(lat),
      lng: parseFloat(lng),
      radius: radius ? parseInt(radius) : 50,
    });

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: 'Stations synced successfully',
        stats: {
          inserted: result.inserted,
          updated: result.updated,
          skipped: result.skipped,
          total: result.total,
        },
      });
    } else {
      return NextResponse.json(
        { error: result.error },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
