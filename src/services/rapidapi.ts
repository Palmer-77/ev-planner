import { RapidAPIStation, RapidAPIResponse } from '@/types/rapidapi';

const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY || '';
const RAPIDAPI_HOST = 'electric-vehicle-charging-stations.p.rapidapi.com';

interface FetchStationsParams {
  lat: number;
  lng: number;
  radius?: number;
  page?: number;
  perPage?: number;
  accessType?: string;
  connectorType?: string;
  network?: string;
  ownerType?: string;
}

export async function fetchStationsFromRapidAPI(params: FetchStationsParams): Promise<RapidAPIStation[]> {
  const {
    lat,
    lng,
    radius = 10,
    page = 1,
    perPage = 100,
    accessType = 'public',
    connectorType = '',
    network = '',
    ownerType = 'all'
  } = params;

  const url = new URL(`https://${RAPIDAPI_HOST}/api/getByCordsAdv`);
  url.searchParams.append('lat', lat.toString());
  url.searchParams.append('lng', lng.toString());
  url.searchParams.append('radius', radius.toString());
  url.searchParams.append('page', page.toString());
  url.searchParams.append('per_page', perPage.toString());
  url.searchParams.append('access_param', accessType);
  if (connectorType) url.searchParams.append('ev_connector_type_param', connectorType);
  if (network) url.searchParams.append('ev_network_param', network);
  url.searchParams.append('owner_type_param', ownerType);

  try {
    const response = await fetch(url.toString(), {
      headers: {
        'x-rapidapi-host': RAPIDAPI_HOST,
        'x-rapidapi-key': RAPIDAPI_KEY,
      },
    });

    if (!response.ok) {
      throw new Error(`RapidAPI Error: ${response.status} ${response.statusText}`);
    }

    const data: RapidAPIResponse = await response.json();
    return data.fuel_stations || [];
  } catch (error) {
    console.error('Failed to fetch stations from RapidAPI:', error);
    throw error;
  }
}
