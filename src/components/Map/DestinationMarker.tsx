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
 * Builds a vintage postmark-style Leaflet divIcon distinguishing visited (brick red sealed)
 * vs unvisited (deep ink-navy dashed ring) and currently selected states.
 */
export function createDestinationMarkerIcon(
  destination: Destination,
  visited: boolean,
  isSelected: boolean
): L.DivIcon {
  const ringColor = visited ? '#9E2A2B' : '#1E324F';
  const fillBg = visited ? '#9E2A2B' : '#F4ECDC';
  const textColor = visited ? '#F4ECDC' : '#0F1A2A';
  const size = isSelected ? 46 : 38;
  const roman = ROMAN_NUMERALS[destination.id] ?? '•';
  const scaleShadow = isSelected
    ? 'box-shadow: 0 4px 12px rgba(15, 26, 42, 0.34); transform: scale(1.06);'
    : 'box-shadow: 0 2px 7px rgba(15, 26, 42, 0.22);';

  const html = `
    <div style="
      width: ${size}px;
      height: ${size}px;
      border-radius: 9999px;
      background: ${fillBg};
      border: 2px ${visited ? 'solid' : 'dashed'} ${ringColor};
      color: ${textColor};
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      font-family: 'Fraunces', Georgia, serif;
      font-weight: 600;
      font-size: ${isSelected ? 12 : 11}px;
      line-height: 1;
      transition: transform 140ms ease;
      ${scaleShadow}
    ">
      <span>${roman}</span>
      <span style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; font-size: 7.5px; letter-spacing: 0.08em; margin-top: 2px; opacity: 0.9;">${
        visited ? 'SAH' : 'CAP'
      }</span>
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
      width: 22px;
      height: 22px;
      border-radius: 9999px;
      background: #0F1A2A;
      border: 3px solid #F4ECDC;
      box-shadow: 0 2px 8px rgba(15, 26, 42, 0.4);
    "></div>
  `;

  return L.divIcon({
    html,
    className: 'paskal-user-marker',
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });
}
