'use client';

import React from 'react';
import { useMapEvents } from 'react-leaflet';
import { LatLng } from 'leaflet';

interface MapClickHandlerProps {
  onMapClick: (latlng: LatLng) => void;
}

const MapClickHandler: React.FC<MapClickHandlerProps> = ({ onMapClick }) => {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng);
    },
  });
  return null;
};

export default MapClickHandler;
