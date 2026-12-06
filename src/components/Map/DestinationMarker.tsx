import L from 'leaflet';
import { Destination } from '../../types/paskal';

const ROMAN_NUMERALS: Record<string, string> = {
  'kota-tua': 'I',
  'museum-fatahillah': 'II',
  'pasar-baru': 'III',
  glodok: 'IV',
  pecenongan: 'V',
  'pasar-senen': 'VI',
  menteng: 'VII',
  'blok-m': 'VIII',
  monas: 'IX',
  'taman-ismail-marzuki': 'X',
};

/**
 * Builds a flat vector-style Leaflet divIcon with orange accent for visited/unvisited markers.
 */
export function createDestinationMarkerIcon(
  destination: Destination,
  visited: boolean,
  isSelected: boolean
): L.DivIcon {
  const ringColor = visited ? '#F07F1F' : '#6B7280';
  const fillBg = visited ? '#FFFFFF' : '#FFFFFF';
  const textColor = visited ? '#F07F1F' : '#6B7280';
  const size = isSelected ? 44 : 36;
  const roman = ROMAN_NUMERALS[destination.id] ?? '•';
  const scaleShadow = isSelected
    ? 'box-shadow: 0 4px 12px rgba(240, 127, 31, 0.4); transform: scale(1.08);'
    : 'box-shadow: 0 2px 6px rgba(20, 22, 28, 0.18);';

  const html = `
    <div style="
      width: ${size}px;
      height: ${size}px;
      border-radius: 9999px;
      background: ${fillBg};
      border: 2px solid ${ringColor};
      color: ${textColor};
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      font-family: 'Nunito', system-ui, sans-serif;
      font-weight: 800;
      font-size: ${isSelected ? 13 : 11}px;
      line-height: 1;
      transition: transform 140ms ease;
      ${scaleShadow}
    ">
      <span>${roman}</span>
      <span style="font-family: 'Nunito', system-ui, sans-serif; font-size: 8px; letter-spacing: 0.08em; margin-top: 2px; font-weight: 600;">${visited ? 'SAH' : 'CAP'}</span>
    </div>
  `;

  return L.divIcon({
    html,
    className: 'paskal-stamp-marker',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

export function createUserLocationIcon(): L.DivIcon {
  const html = `
    <div style="
      width: 24px;
      height: 24px;
      border-radius: 9999px;
      background: #F07F1F;
      border: 3px solid #FFFFFF;
      box-shadow: 0 2px 8px rgba(240, 127, 31, 0.5);
    "></div>
  `;

  return L.divIcon({
    html,
    className: 'paskal-user-marker',
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}
