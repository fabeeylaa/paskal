import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { CollectedStamp, Destination } from '../../types/paskal';
import { GeolocationCoords } from '../../hooks/useGeolocation';
import { createDestinationMarkerIcon, createUserLocationIcon } from './DestinationMarker';

interface ExploreMapProps {
  destinations: Destination[];
  stamps: CollectedStamp[];
  selectedDestinationId: string | null;
  userCoords: GeolocationCoords | null;
  panToUserSignal: number;
  onSelectDestination: (destinationId: string) => void;
}

const JAKARTA_CENTER: [number, number] = [-6.1754, 106.8272];

export function ExploreMap({
  destinations,
  stamps,
  selectedDestinationId,
  userCoords,
  panToUserSignal,
  onSelectDestination,
}: ExploreMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const onSelectRef = useRef(onSelectDestination);
  onSelectRef.current = onSelectDestination;

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: JAKARTA_CENTER,
      zoom: 12,
      zoomControl: false,
      attributionControl: true,
    });

    L.control.zoom({ position: 'topright' }).addTo(map);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);

    const markersLayer = L.layerGroup().addTo(map);

    mapRef.current = map;
    markersLayerRef.current = markersLayer;

    // Ensure Leaflet recalculates dimensions after layout settles
    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      userMarkerRef.current = null;
    };
  }, []);

  // Sync destination markers whenever filtered list, stamps, or selection changes
  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    const visitedSet = new Set(stamps.map((s) => s.destinationId));

    destinations.forEach((dest) => {
      const visited = visitedSet.has(dest.id);
      const isSelected = dest.id === selectedDestinationId;
      const marker = L.marker([dest.coordinates.lat, dest.coordinates.lng], {
        icon: createDestinationMarkerIcon(dest, visited, isSelected),
        title: dest.name,
        alt: dest.name,
      });

      marker.on('click', () => {
        onSelectRef.current(dest.id);
      });

      marker.addTo(layer);
    });
  }, [destinations, stamps, selectedDestinationId]);

  // Smoothly pan to selected destination
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedDestinationId) return;
    const target = destinations.find((d) => d.id === selectedDestinationId);
    if (target) {
      map.panTo([target.coordinates.lat, target.coordinates.lng], {
        animate: true,
        duration: 0.45,
      });
    }
  }, [selectedDestinationId, destinations]);

  // Update user GPS marker
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !userCoords) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng([userCoords.lat, userCoords.lng]);
    } else {
      userMarkerRef.current = L.marker([userCoords.lat, userCoords.lng], {
        icon: createUserLocationIcon(),
        title: 'Lokasi Anda Saat Ini',
      }).addTo(map);
    }
  }, [userCoords]);

  // Pan to user coordinates when requested
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !userCoords || panToUserSignal === 0) return;
    map.setView([userCoords.lat, userCoords.lng], 15, { animate: true });
  }, [panToUserSignal, userCoords]);

  return (
    <div
      ref={containerRef}
      data-testid="explore-leaflet-map"
      className="paskal-map h-full w-full bg-[#EAE0CC]"
    />
  );
}
