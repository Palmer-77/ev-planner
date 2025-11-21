'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { stations } from '@/data/stations';
import 'leaflet/dist/leaflet.css';
import { LatLng } from 'leaflet';

// Dynamically import Leaflet components to avoid SSR issues
const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => mod.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import('react-leaflet').then((mod) => mod.TileLayer),
  { ssr: false }
);
const Marker = dynamic(
  () => import('react-leaflet').then((mod) => mod.Marker),
  { ssr: false }
);
const Popup = dynamic(
  () => import('react-leaflet').then((mod) => mod.Popup),
  { ssr: false }
);
const Polyline = dynamic(
  () => import('react-leaflet').then((mod) => mod.Polyline),
  { ssr: false }
);

// Dynamically import the click handler to avoid SSR issues with useMapEvents
const MapClickHandler = dynamic(
  () => import('./MapClickHandler'),
  { ssr: false }
);

// Dynamically import LocationSearch to avoid SSR issues
const LocationSearch = dynamic(
  () => import('./LocationSearch').then((mod) => mod.LocationSearch),
  { ssr: false }
);

// Component to handle map panning - needs to be inside MapContainer
// We'll define it here but it must be used as a child of MapContainer
const MapPanHandler: React.FC<{ center: LatLng | null }> = ({ center }) => {
  // Dynamically import useMap hook to avoid SSR issues
  const { useMap } = require('react-leaflet');
  const map = useMap();
  
  useEffect(() => {
    if (center) {
      map.flyTo(center, 13);
    }
  }, [center, map]);
  return null;
};

// Fix for default marker icon in Leaflet with Next.js
const FixLeafletIcon = () => {
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const L = require('leaflet');
    delete L.Icon.Default.prototype._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    });
  }, []);
  return null;
};

import { useLanguage } from '@/contexts/LanguageContext';

interface MapDisplayProps {
  onDistanceChange?: (distance: number) => void;
}

export const MapDisplay: React.FC<MapDisplayProps> = ({ onDistanceChange }) => {
  const { t } = useLanguage();
  const [isMounted, setIsMounted] = useState(false);
  const [startPoint, setStartPoint] = useState<LatLng | null>(null);
  const [endPoint, setEndPoint] = useState<LatLng | null>(null);
  const [mapCenter, setMapCenter] = useState<LatLng | null>(null);

  const [routePath, setRoutePath] = useState<LatLng[] | null>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleMapClick = (latlng: LatLng) => {
    if (!startPoint) {
      setStartPoint(latlng);
    } else if (!endPoint) {
      setEndPoint(latlng);
      fetchRoute(startPoint, latlng);
    } else {
      // Reset and start over
      setStartPoint(latlng);
      setEndPoint(null);
      setRoutePath(null);
      if (onDistanceChange) onDistanceChange(0);
    }
  };

  const handleLocationSelect = (lat: number, lng: number, type: 'start' | 'end') => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const L = require('leaflet');
    const point = new L.LatLng(lat, lng);
    
    setMapCenter(point);

    if (type === 'start') {
      setStartPoint(point);
      if (endPoint) {
        fetchRoute(point, endPoint);
      }
    } else {
      setEndPoint(point);
      if (startPoint) {
        fetchRoute(startPoint, point);
      }
    }
  };

  const fetchRoute = async (start: LatLng, end: LatLng) => {
    try {
      // OSRM Public API
      const response = await fetch(
        `https://router.project-osrm.org/route/v1/driving/${start.lng},${start.lat};${end.lng},${end.lat}?overview=full&geometries=geojson`
      );
      const data = await response.json();

      if (data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        const distanceKm = Math.round(route.distance / 1000);
        
        // Convert GeoJSON coordinates [lng, lat] to Leaflet LatLng [lat, lng]
        const coordinates = route.geometry.coordinates.map((coord: number[]) => ({
          lat: coord[1],
          lng: coord[0],
        }));

        setRoutePath(coordinates);
        
        if (onDistanceChange) {
          onDistanceChange(distanceKm);
        }
      }
    } catch (error) {
      console.error('Error fetching route:', error);
      // Fallback to straight line * 1.3 if API fails
      const distanceInMeters = start.distanceTo(end);
      const distanceInKm = distanceInMeters / 1000;
      const estimatedRoadDistance = Math.round(distanceInKm * 1.3);
      
      setRoutePath([start, end]); // Straight line
      if (onDistanceChange) {
        onDistanceChange(estimatedRoadDistance);
      }
    }
  };

  if (!isMounted) {
    return (
      <div className="w-full h-[400px] bg-gray-100 rounded-2xl flex items-center justify-center text-gray-400">
        {t('mapLoading')}
      </div>
    );
  }

  return (
    <div className="w-full h-[500px] rounded-2xl overflow-hidden shadow-lg border border-gray-200 relative z-0">
      {/* Search Overlay */}
      <div className="absolute top-4 left-4 right-4 z-[1000] flex flex-col gap-2 sm:flex-row sm:gap-4 max-w-2xl">
        <LocationSearch 
          placeholder={t('searchStart')}
          onSelectLocation={(lat, lng) => handleLocationSelect(lat, lng, 'start')}
          className="flex-1 shadow-md rounded-xl"
        />
        <LocationSearch 
          placeholder={t('searchEnd')}
          onSelectLocation={(lat, lng) => handleLocationSelect(lat, lng, 'end')}
          className="flex-1 shadow-md rounded-xl"
        />
      </div>

      <FixLeafletIcon />
      <MapContainer
        center={[13.7563, 100.5018]} // Bangkok
        zoom={10}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapClickHandler onMapClick={handleMapClick} />
        <MapPanHandler center={mapCenter} />

        {/* Start Point Marker (Green) */}
        {startPoint && (
          <Marker position={startPoint}>
            <Popup>Start Point</Popup>
          </Marker>
        )}

        {/* End Point Marker (Red) */}
        {endPoint && (
          <Marker position={endPoint}>
            <Popup>End Point</Popup>
          </Marker>
        )}

        {/* Route Line */}
        {routePath && (
          <Polyline
            positions={routePath}
            color="blue"
            weight={4}
            opacity={0.7}
          />
        )}

        {stations.map((station) => (
          <Marker key={station.id} position={[station.latitude, station.longitude]}>
            <Popup>
              <div className="p-1">
                <h3 className="font-bold text-sm">{station.name}</h3>
                <p className="text-xs text-gray-600">{station.provider}</p>
                <div className="mt-2 space-y-1">
                  {station.connectors.map((c, idx) => (
                    <div key={idx} className="flex justify-between text-xs">
                      <span className="font-medium">{c.type}</span>
                      <span className={c.status === 'Available' ? 'text-green-600' : 'text-red-600'}>
                        {c.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      
      {/* Instructions Overlay */}
      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm p-3 rounded-lg shadow-md text-xs z-[1000]">
        <p className="font-bold mb-1">Map Routing:</p>
        <ol className="list-decimal list-inside space-y-1 text-gray-600">
          <li>Click to set <span className="text-blue-600 font-bold">Start</span></li>
          <li>Click to set <span className="text-red-600 font-bold">End</span></li>
        </ol>
      </div>
    </div>
  );
};
