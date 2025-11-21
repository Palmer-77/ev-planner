import { NextRequest, NextResponse } from 'next/server';
import { getAllStations, getStationsInArea } from '@/actions/stationActions';

/**
 * API Route: GET /api/stations
 * Get all charging stations or filter by area
 * 
 * Query params (optional):
 * - minLat, maxLat, minLng, maxLng: for bounding box filtering
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const minLat = searchParams.get('minLat');
    const maxLat = searchParams.get('maxLat');
    const minLng = searchParams.get('minLng');
    const maxLng = searchParams.get('maxLng');

    // If bounding box params provided, filter by area
    if (minLat && maxLat && minLng && maxLng) {
      const result = await getStationsInArea({
        minLat: parseFloat(minLat),
        maxLat: parseFloat(maxLat),
        minLng: parseFloat(minLng),
        maxLng: parseFloat(maxLng),
      });

      if (result.success) {
        return NextResponse.json({
          success: true,
          stations: result.stations,
          count: result.stations?.length || 0,
        });
      } else {
        return NextResponse.json(
          { error: result.error },
          { status: 500 }
        );
      }
    }

    // Otherwise, return all stations
    const result = await getAllStations();
    
    if (result.success) {
      return NextResponse.json({
        success: true,
        stations: result.stations,
        count: result.stations?.length || 0,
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
