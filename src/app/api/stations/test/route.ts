import { NextRequest, NextResponse } from 'next/server';
import { fetchStationsFromRapidAPI } from '@/services/rapidapi';

/**
 * Test endpoint to verify RapidAPI connection
 * GET /api/stations/test?lat=13.7563&lng=100.5018
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const lat = searchParams.get('lat') || '13.7563';
    const lng = searchParams.get('lng') || '100.5018';

    const stations = await fetchStationsFromRapidAPI({
      lat: parseFloat(lat),
      lng: parseFloat(lng),
      radius: 50,
    });

    return NextResponse.json({
      success: true,
      count: stations.length,
      stations: stations.slice(0, 5), // Return first 5 for preview
      message: `Found ${stations.length} stations`,
    });
  } catch (error) {
    console.error('Test API Error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error',
        details: error 
      },
      { status: 500 }
    );
  }
}
