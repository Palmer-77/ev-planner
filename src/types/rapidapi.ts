// RapidAPI Charging Stations Response Types
export interface RapidAPIStation {
  id: string;
  station_name: string;
  street_address?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  latitude: number;
  longitude: number;
  access_code?: string;
  ev_network?: string;
  ev_connector_types?: string[];
  owner_type_code?: string;
  [key: string]: any; // Allow additional fields
}

export interface RapidAPIResponse {
  fuel_stations?: RapidAPIStation[];
  total_results?: number;
  station_locator_url?: string;
}
