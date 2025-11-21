import { POI } from '@/types/openChargeMap';

const API_BASE_URL = 'https://api.openchargemap.io/v3/poi/';

// You can replace this with a real key if provided by the user
// For now, we'll try to read it from an environment variable or use a placeholder
const API_KEY = process.env.NEXT_PUBLIC_OPENCHARGEMAP_API_KEY || '';

export const fetchThaiStations = async (): Promise<POI[]> => {
  try {
    const params = new URLSearchParams({
      output: 'json',
      countrycode: 'TH',
      maxresults: '1000',
      compact: 'true',
      verbose: 'false',
    });

    // Only append API key if it exists
    if (API_KEY) {
      params.append('key', API_KEY);
    }

    const response = await fetch(`${API_BASE_URL}?${params.toString()}`);

    if (!response.ok) {
      if (response.status === 403) {
        throw new Error('API Key Required');
      }
      throw new Error(`API Error: ${response.statusText}`);
    }

    const data = await response.json();
    return data as POI[];
  } catch (error) {
    console.error('Failed to fetch stations:', error);
    throw error;
  }
};
