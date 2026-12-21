import * as THREE from 'three';
import { useTheme } from '../../context/ThemeContext';

// Scene colours for each site theme. Light sits on the paper surface; dark is
// the warm roasted-brown look. Section backgrounds use the same colours.
const PALETTES = {
  light: {
    dark: false,
    bg: '#fffaf3',
    universeBg: '#fffaf3',
    experienceBg: '#f6ecdf',
    universeFog: [10, 28],
    floor: '#efe2d0',
    hemi: ['#fff4e6', '#d9bfa3', 0.75],
    ambient: 0.7,
    ecAmbient: [0.9, '#fff1e0'],
    ecHemi: ['#fff4e6', '#b89a80', 0.6],
    plaster: '#e6d3bd',
    wall: '#f6eadc',
    glowBlending: THREE.NormalBlending,
    glowScale: 0.5,
    particles: '#a8703f',
  },
  dark: {
    dark: true,
    bg: '#2a1a12',
    universeBg: '#2a1a12',
    experienceBg: '#33201a',
    universeFog: [6, 16],
    floor: '#1c120d',
    hemi: ['#ffe2c2', '#1c120d', 0.6],
    ambient: 0.4,
    ecAmbient: [0.55, '#ffd9b0'],
    ecHemi: ['#ffe0c0', '#2a160c', 0.35],
    plaster: '#6b4a36',
    wall: '#c9a58a',
    glowBlending: THREE.AdditiveBlending,
    glowScale: 1,
    particles: '#c99a5a',
  },
};

export function paletteFor(theme) {
  return PALETTES[theme] || PALETTES.light;
}

/** Scene palette for the current site theme. Works inside <Canvas> (R3F bridges context). */
export function usePalette() {
  return paletteFor(useTheme().theme);
}
