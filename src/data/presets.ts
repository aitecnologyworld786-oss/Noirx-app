import type {
  AspectPreset,
  EffectPreset,
  FilterPreset,
  GenericPreset,
  TransitionPreset,
} from '../types/studio';

// =========================================================================
// 104 GENUINELY DISTINCT FILTER PRESETS (52 FREE / 52 PRO)
// =========================================================================
const FILTER_SPECS: Array<[string, string, number, number, number, number, number, number, number, string, number, number]> = [
  // [name, category, brightness, contrast, saturate, sepia, hueRotate, grayscale, blur, tintColor, tintAlpha, vignette]
  ['Original Clean', 'Natural', 1, 1, 1, 0, 0, 0, 0, '#000000', 0, 0],
  ['Soft Daylight', 'Natural', 1.06, 0.98, 1.05, 0.04, 0, 0, 0, '#FFF5E1', 0.05, 0.1],
  ['Crisp Morning', 'Natural', 1.08, 1.04, 1.1, 0, -4, 0, 0, '#E8F4FF', 0.06, 0.08],
  ['Pure Ivory', 'Natural', 1.1, 0.96, 0.94, 0.06, 0, 0, 0, '#FAF6EE', 0.06, 0.12],
  ['Neutral Matte', 'Natural', 1.02, 0.9, 0.9, 0.03, 0, 0, 0, '#1C1D21', 0.07, 0.15],
  ['Fresh Botanical', 'Natural', 1.04, 1.05, 1.18, 0, -8, 0, 0, '#0E3B2B', 0.06, 0.12],
  ['Open Air', 'Natural', 1.07, 1.02, 1.02, 0, 2, 0, 0, '#B9DCFF', 0.05, 0.05],

  ['Noir Obsidian', 'Monochrome', 0.98, 1.38, 0, 0, 0, 1, 0, '#050507', 0.08, 0.42],
  ['Silver Gelatin', 'Monochrome', 1.05, 1.24, 0, 0.04, 0, 1, 0, '#C8CED6', 0.06, 0.28],
  ['Leica Monochrom', 'Monochrome', 0.96, 1.44, 0, 0, 0, 1, 0, '#0E0E10', 0.05, 0.35],
  ['Tri-X 400', 'Monochrome', 1.02, 1.32, 0, 0.08, 0, 1, 0, '#22201C', 0.08, 0.32],
  ['Soft Graphite', 'Monochrome', 1.04, 1.08, 0, 0, 0, 1, 0, '#2E3036', 0.07, 0.2],
  ['Platinum Print', 'Monochrome', 1.08, 1.18, 0, 0.06, 0, 1, 0, '#DED7CC', 0.08, 0.24],
  ['High Key B&W', 'Monochrome', 1.18, 1.28, 0, 0, 0, 1, 0, '#FFFFFF', 0.06, 0.1],

  ['Teal & Amber', 'Cinematic', 0.96, 1.22, 1.14, 0.08, -10, 0, 0, '#0D4A55', 0.14, 0.34],
  ['Anamorphic Dusk', 'Cinematic', 0.94, 1.28, 1.08, 0.12, -14, 0, 0, '#1A2D4F', 0.16, 0.38],
  ['Cinema Gold', 'Cinematic', 1.02, 1.2, 1.12, 0.16, 4, 0, 0, '#D4AF37', 0.11, 0.3],
  ['Blockbuster Slate', 'Cinematic', 0.95, 1.26, 0.92, 0.04, -18, 0, 0, '#1F3A4D', 0.18, 0.36],
  ['Desert Epic', 'Cinematic', 1.04, 1.18, 1.16, 0.24, -6, 0, 0, '#C98A3A', 0.12, 0.28],
  ['Midnight Frame', 'Cinematic', 0.88, 1.32, 0.98, 0, 12, 0, 0, '#0A1931', 0.22, 0.45],
  ['Rainy Tokyo', 'Cinematic', 0.94, 1.24, 1.22, 0, -24, 0, 0, '#0F4C5C', 0.16, 0.38],

  ['Hollywood 35mm', 'Hollywood', 1.02, 1.26, 1.15, 0.1, -6, 0, 0, '#3D2718', 0.11, 0.3],
  ['Matinee Velvet', 'Hollywood', 0.99, 1.22, 1.05, 0.18, 2, 0, 0, '#4A2B1D', 0.13, 0.35],
  ['Oscar Gala', 'Hollywood', 1.04, 1.18, 1.08, 0.14, 6, 0, 0, '#D4AF37', 0.09, 0.26],
  ['Technicolor Dye', 'Hollywood', 1.04, 1.3, 1.42, 0.06, -4, 0, 0, '#8A2BE2', 0.06, 0.22],
  ['Director Cut', 'Hollywood', 0.93, 1.34, 0.88, 0.05, -12, 0, 0, '#132229', 0.16, 0.4],
  ['Premiere Bronze', 'Hollywood', 1.0, 1.2, 1.1, 0.22, -4, 0, 0, '#8C5B2B', 0.14, 0.32],
  ['IMAX Clarity', 'Hollywood', 1.03, 1.32, 1.18, 0, 0, 0, 0, '#0E1C26', 0.08, 0.24],

  ['Kodak Portra', 'Film', 1.06, 1.05, 1.04, 0.12, -2, 0, 0, '#F5DEC4', 0.09, 0.16],
  ['Fuji Velvia', 'Film', 1.02, 1.24, 1.45, 0.04, 4, 0, 0, '#1A4B3A', 0.08, 0.2],
  ['CineStill 800T', 'Film', 0.96, 1.2, 1.12, 0.06, -22, 0, 0, '#12546B', 0.17, 0.32],
  ['Ektar Punch', 'Film', 1.02, 1.22, 1.38, 0.08, 2, 0, 0, '#B04A2B', 0.08, 0.2],
  ['Superia Green', 'Film', 1.0, 1.14, 1.06, 0.06, 14, 0, 0, '#1C4D3B', 0.11, 0.24],
  ['Ilford HP5', 'Film', 1.03, 1.2, 0, 0.03, 0, 1, 0, '#1F1F21', 0.06, 0.28],
  ['Agfa Vista', 'Film', 1.05, 1.12, 1.22, 0.14, -8, 0, 0, '#E39A5C', 0.08, 0.2],

  ['Vintage 1974', 'Vintage', 0.98, 0.96, 0.88, 0.36, -6, 0, 0, '#B08448', 0.15, 0.36],
  ['Faded Polaroid', 'Vintage', 1.08, 0.88, 0.82, 0.26, 4, 0, 0, '#E8D5B5', 0.16, 0.26],
  ['Sepia Archive', 'Vintage', 0.96, 1.12, 0.4, 0.72, -4, 0, 0, '#6B4C2A', 0.16, 0.42],
  ['Analog Tape', 'Vintage', 0.95, 1.04, 0.92, 0.2, 10, 0, 0.3, '#5C3D2E', 0.13, 0.34],
  ['Dusty Attic', 'Vintage', 0.94, 0.92, 0.76, 0.42, -10, 0, 0, '#8A6F52', 0.18, 0.4],
  ['Retro Cassette', 'Vintage', 1.0, 1.08, 1.12, 0.22, 18, 0, 0, '#9E3A64', 0.11, 0.28],

  ['HDR Vivid', 'HDR', 1.04, 1.38, 1.34, 0, 0, 0, 0, '#0F172A', 0.04, 0.18],
  ['HDR Micro', 'HDR', 1.02, 1.46, 1.16, 0, -2, 0, 0, '#1B2430', 0.06, 0.22],
  ['HDR Balanced', 'HDR', 1.06, 1.24, 1.22, 0.02, 0, 0, 0, '#FFFFFF', 0.04, 0.14],
  ['HDR Architecture', 'HDR', 1.03, 1.42, 0.92, 0, -6, 0, 0, '#2C3E50', 0.1, 0.24],
  ['HDR Chrome', 'HDR', 1.05, 1.48, 0.78, 0, 4, 0, 0, '#B8C2CC', 0.12, 0.2],
  ['HDR Landscape', 'HDR', 1.04, 1.34, 1.44, 0.03, -4, 0, 0, '#154360', 0.07, 0.18],

  ['Editorial Skin', 'Portrait', 1.06, 1.08, 0.98, 0.09, -2, 0, 0, '#E8C5B0', 0.08, 0.18],
  ['Beauty Soft', 'Portrait', 1.1, 0.98, 1.04, 0.08, 0, 0, 0.4, '#F7DDD4', 0.09, 0.16],
  ['Sculpted Studio', 'Portrait', 0.99, 1.22, 0.94, 0.05, 0, 0, 0, '#1A1614', 0.09, 0.3],
  ['Warm Vogue', 'Portrait', 1.04, 1.14, 1.06, 0.15, -4, 0, 0, '#C98A5C', 0.09, 0.22],
  ['Alabaster Glow', 'Portrait', 1.12, 1.02, 0.88, 0.04, 4, 0, 0.2, '#EAEFF7', 0.09, 0.12],
  ['Bronze Contour', 'Portrait', 0.98, 1.18, 1.12, 0.2, -6, 0, 0, '#9E6235', 0.12, 0.26],

  ['24K Obsidian', 'Luxury', 0.96, 1.28, 0.88, 0.2, 4, 0, 0, '#D4AF37', 0.16, 0.42],
  ['Champagne Silk', 'Luxury', 1.05, 1.12, 0.96, 0.18, 6, 0, 0, '#E6CFA0', 0.12, 0.24],
  ['Sterling Suite', 'Luxury', 1.02, 1.22, 0.56, 0, 0, 0.35, 0, '#B9C4D0', 0.14, 0.3],
  ['Onyx Lounge', 'Luxury', 0.9, 1.36, 0.78, 0.08, 2, 0, 0, '#0C0B0A', 0.16, 0.48],
  ['Rose Atelier', 'Luxury', 1.03, 1.14, 1.02, 0.14, -12, 0, 0, '#C98B8B', 0.12, 0.25],
  ['Geneva Watch', 'Luxury', 0.99, 1.34, 0.68, 0.06, -4, 0.2, 0, '#96A0AB', 0.11, 0.34],
  ['Black Diamond', 'Luxury', 0.94, 1.4, 0.42, 0, 0, 0.5, 0, '#D4AF37', 0.08, 0.44],

  ['Cyber Magenta', 'Neon', 0.98, 1.3, 1.56, 0, 32, 0, 0, '#D633B5', 0.16, 0.3],
  ['Electric Cyan', 'Neon', 1.0, 1.28, 1.5, 0, -40, 0, 0, '#00D4FF', 0.16, 0.28],
  ['Acid Lime', 'Neon', 1.02, 1.26, 1.48, 0, 58, 0, 0, '#A3FF12', 0.12, 0.26],
  ['Ultraviolet', 'Neon', 0.94, 1.34, 1.46, 0, -72, 0, 0, '#6B21A8', 0.2, 0.36],
  ['Laser Crimson', 'Neon', 0.95, 1.32, 1.44, 0, -18, 0, 0, '#E11D48', 0.16, 0.34],
  ['Tokyo Drift', 'Neon', 0.96, 1.3, 1.52, 0, -108, 0, 0, '#0EA5E9', 0.17, 0.34],

  ['Stormy Shadow', 'Moody', 0.88, 1.24, 0.72, 0.08, -8, 0, 0, '#1B263B', 0.22, 0.44],
  ['Velvet Night', 'Moody', 0.86, 1.3, 0.84, 0.06, 8, 0, 0, '#18122B', 0.22, 0.46],
  ['Foggy Harbor', 'Moody', 0.95, 1.02, 0.62, 0.04, -12, 0.2, 0.2, '#4A5759', 0.18, 0.34],
  ['Espresso Dark', 'Moody', 0.9, 1.26, 0.8, 0.24, -4, 0, 0, '#2C1A11', 0.22, 0.42],
  ['Slate Solitude', 'Moody', 0.92, 1.18, 0.52, 0, -16, 0.35, 0, '#2D3A45', 0.2, 0.38],
  ['Rainforest Low', 'Moody', 0.9, 1.22, 0.88, 0.08, 16, 0, 0, '#0F291E', 0.2, 0.4],

  ['Golden Hour', 'Warm', 1.06, 1.12, 1.26, 0.22, -6, 0, 0, '#F59E0B', 0.13, 0.2],
  ['Amber Hearth', 'Warm', 1.0, 1.16, 1.2, 0.3, -10, 0, 0, '#B45309', 0.16, 0.28],
  ['Sunset Silk', 'Warm', 1.04, 1.14, 1.3, 0.18, -14, 0, 0, '#EA580C', 0.12, 0.22],
  ['Honey Linen', 'Warm', 1.08, 1.04, 1.1, 0.2, 4, 0, 0, '#EAB308', 0.1, 0.16],
  ['Terracotta', 'Warm', 1.01, 1.16, 1.14, 0.26, -12, 0, 0, '#9A3412', 0.13, 0.24],
  ['Desert Sand', 'Warm', 1.07, 1.06, 0.96, 0.28, -2, 0, 0, '#C2A378', 0.13, 0.18],

  ['Nordic Ice', 'Cool', 1.05, 1.16, 0.84, 0, -16, 0.1, 0, '#93C5FD', 0.14, 0.22],
  ['Arctic Slate', 'Cool', 0.98, 1.24, 0.72, 0, -24, 0.18, 0, '#3B82F6', 0.14, 0.3],
  ['Cobalt Mist', 'Cool', 0.96, 1.18, 0.92, 0, -30, 0, 0, '#1D4ED8', 0.16, 0.3],
  ['Glacier Steel', 'Cool', 1.04, 1.22, 0.66, 0, -10, 0.25, 0, '#64748B', 0.14, 0.24],
  ['Oceanic Deep', 'Cool', 0.93, 1.28, 1.04, 0, -36, 0, 0, '#0369A1', 0.18, 0.34],
  ['Frosted Silver', 'Cool', 1.09, 1.1, 0.56, 0, 0, 0.38, 0, '#CBD5E1', 0.12, 0.18],

  ['Track Asphalt', 'Automotive', 0.95, 1.38, 0.88, 0.04, -6, 0.12, 0, '#1E293B', 0.15, 0.36],
  ['Satin Carbon', 'Automotive', 0.92, 1.44, 0.62, 0, 0, 0.35, 0, '#0A0B0E', 0.16, 0.42],
  ['Supercar Gloss', 'Automotive', 1.02, 1.36, 1.24, 0.02, -4, 0, 0, '#14213D', 0.1, 0.28],
  ['Headlight Amber', 'Automotive', 0.97, 1.32, 1.18, 0.16, -8, 0, 0, '#D97706', 0.14, 0.38],
  ['Garage Concrete', 'Automotive', 0.96, 1.28, 0.72, 0.05, 0, 0.22, 0, '#334155', 0.16, 0.32],
  ['Showroom Spec', 'Automotive', 1.06, 1.3, 0.94, 0, 0, 0.08, 0, '#E2E8F0', 0.08, 0.22],

  ['Alpine Peak', 'Landscape', 1.04, 1.24, 1.18, 0, -8, 0, 0, '#0284C7', 0.08, 0.18],
  ['Emerald Valley', 'Landscape', 1.02, 1.18, 1.36, 0.04, 12, 0, 0, '#047857', 0.1, 0.2],
  ['Canyon Flare', 'Landscape', 1.05, 1.26, 1.32, 0.18, -10, 0, 0, '#B45309', 0.1, 0.22],
  ['Coastal Breeze', 'Landscape', 1.08, 1.12, 1.22, 0.02, -14, 0, 0, '#06B6D4', 0.08, 0.14],
  ['Autumn Birch', 'Landscape', 1.02, 1.2, 1.28, 0.22, -12, 0, 0, '#D97706', 0.11, 0.22],
  ['Misty Pine', 'Landscape', 0.96, 1.16, 0.92, 0.06, 10, 0, 0, '#115E59', 0.12, 0.28],

  ['Viral Pop', 'Social', 1.06, 1.24, 1.34, 0, -2, 0, 0, '#FFDFBA', 0.05, 0.14],
  ['Clean Reel', 'Social', 1.08, 1.14, 1.12, 0.03, 0, 0, 0, '#FFFFFF', 0.04, 0.1],
  ['Minimal Feed', 'Social', 1.04, 1.02, 0.82, 0.06, 0, 0.12, 0, '#E5E7EB', 0.08, 0.14],
  ['Creator Contrast', 'Social', 0.99, 1.32, 1.16, 0.04, -4, 0, 0, '#0F172A', 0.08, 0.26],
  ['Warm Vlog', 'Social', 1.07, 1.1, 1.18, 0.12, -3, 0, 0, '#FDBA74', 0.08, 0.14],
  ['Soft Pastel', 'Social', 1.12, 0.96, 0.94, 0.08, 6, 0, 0, '#FBCFE8', 0.09, 0.1],
  ['Night Story', 'Social', 0.92, 1.26, 1.08, 0, -14, 0, 0, '#1E1B4B', 0.18, 0.36],
  ['Crisp Thumbnail', 'Social', 1.05, 1.4, 1.38, 0, 0, 0, 0, '#000000', 0.04, 0.22],
];

export const FILTER_PRESETS: FilterPreset[] = FILTER_SPECS.map((s, idx) => ({
  id: `flt-${idx + 1}`,
  name: s[0],
  category: s[1],
  tier: idx < 52 ? 'free' : 'pro',
  brightness: s[2],
  contrast: s[3],
  saturate: s[4],
  sepia: s[5],
  hueRotate: s[6],
  grayscale: s[7],
  blur: s[8],
  invert: 0,
  tintColor: s[9],
  tintAlpha: s[10],
  vignette: s[11],
}));

// =========================================================================
// 104 VIDEO EFFECT PRESETS (52 FREE / 52 PRO)
// =========================================================================
const EFFECT_FAMILIES: Array<{ category: string; kind: EffectPreset['kind']; names: string[]; accent: string; secondary: string }> = [
  { category: 'Glow', kind: 'glow', names: ['Soft Halo', 'Gold Aura', 'Silver Bloom', 'Warm Crown Glow', 'Chroma Halo', 'Deep Edge Glow'], accent: '#D4AF37', secondary: '#FFFFFF' },
  { category: 'Neon', kind: 'neon', names: ['Gold Wireframe', 'Silver Outline', 'Ice Neon Rim', 'Amber Pulse Edge', 'Dual Tone Neon', 'Crimson Edge'], accent: '#F0D278', secondary: '#C8CED6' },
  { category: 'RGB Split', kind: 'rgb', names: ['Micro Split', 'Horizontal Shift', 'Diagonal Prism', 'Beat Split', 'Cinema Fringe', 'Anamorphic Split'], accent: '#FF3366', secondary: '#00E5FF' },
  { category: 'Glitch', kind: 'glitch', names: ['Signal Tear', 'Frame Drop', 'Block Corrupt', 'Digital Slice', 'Sync Jitter', 'Data Moshing'], accent: '#F0D278', secondary: '#00E5FF' },
  { category: 'VHS', kind: 'vhs', names: ['VHS 1992', 'Tracking Noise', 'Hi-8 Soft', 'Betamax Grit', 'Camcorder OSD', 'Rewind Bar'], accent: '#FFFFFF', secondary: '#FF5A5A' },
  { category: 'Film Grain', kind: 'grain', names: ['Fine 35mm', 'Coarse 16mm', 'Super 8 Dust', 'Silver Halide', 'Darkroom Grit', 'Soft ISO 3200'], accent: '#EAEAEA', secondary: '#111111' },
  { category: 'Sparks', kind: 'sparks', names: ['Gold Embers', 'Welding Shower', 'Forge Sparks', 'Drift Sparks', 'Micro Glint', 'Firecracker Pop'], accent: '#F59E0B', secondary: '#FEF08A' },
  { category: 'Smoke', kind: 'smoke', names: ['Obsidian Mist', 'Stage Haze', 'Silver Fog', 'Incense Plume', 'Dry Ice Low', 'Studio Atmosphere'], accent: '#CBD5E1', secondary: '#475569' },
  { category: 'Fire', kind: 'fire', names: ['Bottom Ember', 'Torch Glow', 'Heat Shimmer', 'Blaze Rim', 'Ash Rise', 'Smolder Floor'], accent: '#EA580C', secondary: '#FACC15' },
  { category: 'Lightning', kind: 'lightning', names: ['White Arc', 'Gold Bolt', 'Static Pulse', 'Storm Flash', 'Rim Strike', 'Electric Surge'], accent: '#E0F2FE', secondary: '#D4AF37' },
  { category: 'Particles', kind: 'particles', names: ['Gold Dust', 'Silver Motes', 'Star Drift', 'Floating Ash', 'Champagne Fizz', 'Atelier Sparkle'], accent: '#F6DF96', secondary: '#FFFFFF' },
  { category: 'Lens Flare', kind: 'flare', names: ['Anamorphic Gold', 'Silver Streak', 'Sun Corner', 'Prism Ring', 'Headlight Star', 'Soft Optical'], accent: '#F5D061', secondary: '#E2E8F0' },
  { category: 'Light Leaks', kind: 'leak', names: ['Amber Burn', 'Film Edge Warm', 'Crimson Sweep', 'Champagne Wash', 'Dual Side Leak', 'Corner Flash'], accent: '#D97706', secondary: '#FDE68A' },
  { category: 'Atmosphere', kind: 'rain', names: ['Noir Rain', 'Light Drizzle', 'Wind Shear Rain', 'Window Drops', 'Storm Sheet'], accent: '#E2E8F0', secondary: '#64748B' },
  { category: 'Weather', kind: 'snow', names: ['Soft Snowfall', 'Flurry Drift', 'Macro Bokeh Snow', 'Alpine Frost'], accent: '#FFFFFF', secondary: '#CBD5E1' },
  { category: 'Optics', kind: 'bokeh', names: ['Gold Bokeh', 'Silver Circles', 'City Lights Blur', 'Shallow F1.2'], accent: '#F6DF96', secondary: '#CBD5E1' },
  { category: 'Rays', kind: 'rays', names: ['Cathedral Rays', 'Golden Shafts', 'Backlight Beams', 'Volumetric Haze'], accent: '#F0D278', secondary: '#FFFFFF' },
  { category: 'Camera', kind: 'shake', names: ['Handheld Drift', 'Impact Shake', 'Bass Thump', 'Action Tremor'], accent: '#FFFFFF', secondary: '#000000' },
  { category: 'Energy', kind: 'shockwave', names: ['Center Ripple', 'Gold Ring Pulse', 'Bass Wave', 'Sonic Burst'], accent: '#D4AF37', secondary: '#FFFFFF' },
  { category: 'Texture', kind: 'scanlines', names: ['CRT Fine', 'Broadcast Lines', 'Monitor Grid', 'Halftone Press'], accent: '#C8CED6', secondary: '#000000' },
];

export const EFFECT_PRESETS: EffectPreset[] = (() => {
  const out: EffectPreset[] = [];
  out.push({ id: 'fx-0', name: 'None', category: 'Basic', tier: 'free', kind: 'grain', accent: '#FFFFFF', secondary: '#000000', defaultIntensity: 0 });
  let i = 1;
  for (const fam of EFFECT_FAMILIES) {
    for (const nm of fam.names) {
      out.push({
        id: `fx-${i}`,
        name: nm,
        category: fam.category,
        tier: i <= 52 ? 'free' : 'pro',
        kind: fam.kind,
        accent: fam.accent,
        secondary: fam.secondary,
        defaultIntensity: 55,
      });
      i++;
    }
  }
  while (out.length < 104) {
    const idx = out.length;
    out.push({
      id: `fx-${idx}`,
      name: `Studio Optics ${idx - 98}`,
      category: 'Optics',
      tier: 'pro',
      kind: idx % 2 === 0 ? 'reflection' : 'vignette',
      accent: '#D4AF37',
      secondary: '#FFFFFF',
      defaultIntensity: 48,
    });
  }
  return out;
})();

// =========================================================================
// 104 TRANSITION PRESETS (52 FREE / 52 PRO)
// =========================================================================
const TRANSITION_DEFS: Array<[string, TransitionPreset['kind'], TransitionPreset['direction'], TransitionPreset['easing']]> = [
  ['Cross Fade', 'fade', 'center', 'ease-in-out'],
  ['Obsidian Dip', 'fade', 'center', 'cubic-out'],
  ['Silk Dissolve', 'dissolve', 'center', 'ease-in-out'],
  ['Flash White', 'flash', 'center', 'cubic-out'],
  ['Gold Flash', 'flash', 'center', 'ease-in-out'],
  ['Zoom In Soft', 'zoom-in', 'center', 'cubic-out'],
  ['Zoom Punch', 'zoom-in', 'center', 'back-out'],
  ['Zoom Out Reveal', 'zoom-out', 'center', 'ease-in-out'],
  ['Hyper Zoom', 'zoom-in', 'center', 'linear'],
  ['Whip Left', 'whip-pan', 'left', 'cubic-out'],
  ['Whip Right', 'whip-pan', 'right', 'cubic-out'],
  ['Whip Up', 'whip-pan', 'up', 'cubic-out'],
  ['Whip Down', 'whip-pan', 'down', 'cubic-out'],
  ['Slide Left', 'slide', 'left', 'ease-in-out'],
  ['Slide Right', 'slide', 'right', 'ease-in-out'],
  ['Slide Up', 'slide', 'up', 'ease-in-out'],
  ['Slide Down', 'slide', 'down', 'ease-in-out'],
  ['Swipe Left', 'swipe', 'left', 'cubic-out'],
  ['Swipe Right', 'swipe', 'right', 'cubic-out'],
  ['Swipe Up', 'swipe', 'up', 'cubic-out'],
  ['Swipe Down', 'swipe', 'down', 'cubic-out'],
  ['Spin Clockwise', 'spin', 'right', 'back-out'],
  ['Spin Counter', 'spin', 'left', 'back-out'],
  ['Gaussian Blur', 'blur', 'center', 'ease-in-out'],
  ['Motion Blur Cut', 'blur', 'left', 'cubic-out'],
  ['Glitch Tear', 'glitch', 'left', 'linear'],
  ['RGB Snap', 'glitch', 'right', 'linear'],
  ['Light Leak Warm', 'light-leak', 'right', 'ease-in-out'],
  ['Light Leak Silver', 'light-leak', 'left', 'ease-in-out'],
  ['Push Left', 'push', 'left', 'ease-in-out'],
  ['Push Right', 'push', 'right', 'ease-in-out'],
  ['Push Up', 'push', 'up', 'ease-in-out'],
  ['Push Down', 'push', 'down', 'ease-in-out'],
  ['3D Flip Left', 'flip-3d', 'left', 'cubic-out'],
  ['3D Flip Right', 'flip-3d', 'right', 'cubic-out'],
  ['3D Flip Vertical', 'flip-3d', 'up', 'ease-in-out'],
  ['Iris Circle', 'iris', 'center', 'ease-in-out'],
  ['Wipe Curtain', 'wipe', 'left', 'ease-in-out'],
  ['Wipe Reveal', 'wipe', 'right', 'ease-in-out'],
  ['Wipe Horizon', 'wipe', 'up', 'ease-in-out'],
  ['Wipe Drop', 'wipe', 'down', 'ease-in-out'],
];

const TRANSITION_MODIFIERS = ['Clean', 'Cinema', 'Elastic'];
export const TRANSITION_PRESETS: TransitionPreset[] = (() => {
  const out: TransitionPreset[] = [
    { id: 'tr-none', name: 'Hard Cut', category: 'Basic', tier: 'free', kind: 'fade', direction: 'center', easing: 'linear', defaultDuration: 0 },
  ];
  let idx = 1;
  for (const mod of TRANSITION_MODIFIERS) {
    for (const [name, kind, direction, easing] of TRANSITION_DEFS) {
      if (out.length >= 104) break;
      out.push({
        id: `tr-${idx}`,
        name: mod === 'Clean' ? name : `${mod} ${name}`,
        category: kind.replace('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        tier: idx <= 52 ? 'free' : 'pro',
        kind,
        direction,
        easing: mod === 'Elastic' ? 'back-out' : easing,
        defaultDuration: mod === 'Cinema' ? 0.9 : mod === 'Elastic' ? 0.6 : 0.5,
      });
      idx++;
    }
  }
  return out;
})();

// =========================================================================
// 104 ANIMATION PRESETS
// =========================================================================
const ANIM_CATS = ['Entrance', 'Exit', 'Loop', 'Text', 'Logo', 'Photo', 'Object', 'Particle'];
const ANIM_VERBS = ['Fade', 'Zoom', 'Slide Up', 'Slide Down', 'Slide Left', 'Slide Right', 'Bounce', 'Rotate', 'Shake', 'Float', 'Glow Pulse', 'Flip 3D', 'Typewriter'];

export const ANIMATION_PRESETS: GenericPreset[] = (() => {
  const out: GenericPreset[] = [];
  let i = 1;
  for (const cat of ANIM_CATS) {
    for (const verb of ANIM_VERBS) {
      out.push({
        id: `anim-${i}`,
        name: `${cat} ${verb}`,
        category: cat,
        tier: i <= 52 ? 'free' : 'pro',
        params: {
          mode: verb.toLowerCase().replace(/\s+/g, '-'),
          duration: cat === 'Loop' ? 2.4 : 0.85,
          easing: verb.includes('Bounce') ? 'cubic-bezier(0.34,1.56,0.64,1)' : 'cubic-bezier(0.16,1,0.3,1)',
        },
      });
      i++;
    }
  }
  return out;
})();

// =========================================================================
// 104 BODY EFFECTS PRESETS
// =========================================================================
const BODY_CATS = ['Silhouette', 'Neon Edge', 'Rim Light', 'Motion Trail', 'Shadow', 'Background Sep', 'Aura', 'Pose Frame'];
const BODY_STYLES = ['Gold Contour', 'Silver Outline', 'Obsidian Shadow', 'Ice Halo', 'Amber Flame', 'Crimson Edge', 'Ghost Echo', 'Triple Trail', 'Studio Key', 'Hard Cutout', 'Monochrome Aura', 'Cyber Grid', 'Prism Split'];

export const BODY_EFFECT_PRESETS: GenericPreset[] = (() => {
  const out: GenericPreset[] = [];
  let i = 1;
  for (const cat of BODY_CATS) {
    for (const st of BODY_STYLES) {
      out.push({
        id: `body-${i}`,
        name: `${st} · ${cat}`,
        category: cat,
        tier: i <= 52 ? 'free' : 'pro',
        params: {
          edgeThreshold: 18 + (i % 5) * 10,
          glowColor: st.includes('Gold') ? '#D4AF37' : st.includes('Crimson') ? '#E11D48' : st.includes('Ice') ? '#38BDF8' : st.includes('Amber') ? '#F59E0B' : '#E2E8F0',
          trailCount: cat === 'Motion Trail' ? 4 : cat === 'Silhouette' ? 1 : 2,
          bgDim: cat === 'Background Sep' ? 0.68 : 0.25,
          mode: cat.toLowerCase(),
        },
      });
      i++;
    }
  }
  return out;
})();

// =========================================================================
// 104 CAR EFFECTS PRESETS
// =========================================================================
const CAR_CATS = ['Paint Shift', 'Chrome & Satin', 'Underglow', 'Headlights', 'Wheels', 'Smoke & Trails', 'Cinema Grade', 'Night Wet'];
const CAR_STYLES = ['Obsidian Matte', '24K Gold Foil', 'Brushed Silver', 'Crimson Candy', 'Sapphire Metallic', 'Emerald Pearl', 'Titanium Satin', 'Copper Bronze', 'Ice White', 'Stealth Slate', 'Amber Beam', 'Xenon Flare', 'Rolling Blur'];

export const CAR_EFFECT_PRESETS: GenericPreset[] = (() => {
  const out: GenericPreset[] = [];
  let i = 1;
  for (const cat of CAR_CATS) {
    for (const st of CAR_STYLES) {
      const hueMap: Record<string, number> = {
        'Obsidian Matte': 0, '24K Gold Foil': 42, 'Brushed Silver': 0, 'Crimson Candy': 345,
        'Sapphire Metallic': 215, 'Emerald Pearl': 155, 'Titanium Satin': 200, 'Copper Bronze': 26,
        'Ice White': 195, 'Stealth Slate': 210, 'Amber Beam': 36, 'Xenon Flare': 198, 'Rolling Blur': 0,
      };
      const colorMap: Record<string, string> = {
        '24K Gold Foil': '#D4AF37', 'Crimson Candy': '#E11D48', 'Sapphire Metallic': '#2563EB',
        'Emerald Pearl': '#10B981', 'Copper Bronze': '#C26D2E', 'Ice White': '#E0F2FE',
        'Amber Beam': '#F59E0B', 'Xenon Flare': '#38BDF8',
      };
      out.push({
        id: `car-${i}`,
        name: `${st} · ${cat}`,
        category: cat,
        tier: i <= 52 ? 'free' : 'pro',
        params: {
          hue: hueMap[st] ?? 0,
          tint: colorMap[st] || '#C8CED6',
          underglow: cat === 'Underglow' ? 0.85 : 0.25,
          flare: cat === 'Headlights' ? 0.9 : 0.35,
          smoke: cat === 'Smoke & Trails' ? 0.8 : 0.2,
          wheelBlur: cat === 'Wheels' ? 0.9 : 0,
          metallic: cat === 'Chrome & Satin' ? 0.75 : 0.35,
        },
      });
      i++;
    }
  }
  return out;
})();

// =========================================================================
// 104 VOICE EFFECT PRESETS (REAL WEB AUDIO DSP PARAMETERS)
// =========================================================================
const VOICE_CATS = ['Studio', 'Broadcast', 'Cinema', 'Pitch', 'Space', 'Modulation', 'Vintage', 'Character'];
const VOICE_NAMES = ['Warm Condenser', 'Deep Narrator', 'Crisp Podcast', 'Radio Host', 'Hall Reverb', 'Chamber Echo', 'Tape Slap', 'Subtle Chorus', 'Metallic Flanger', 'Telephone Band', 'Helium Lift', 'Baritone Drop', 'Arena Delay'];

export const VOICE_EFFECT_PRESETS: GenericPreset[] = (() => {
  const out: GenericPreset[] = [];
  let i = 1;
  for (const cat of VOICE_CATS) {
    for (const nm of VOICE_NAMES) {
      out.push({
        id: `vox-${i}`,
        name: `${cat} · ${nm}`,
        category: cat,
        tier: i <= 52 ? 'free' : 'pro',
        params: {
          pitch: nm.includes('Helium') ? 1.35 : nm.includes('Baritone') || nm.includes('Deep') ? 0.84 : 1 + ((i % 7) - 3) * 0.03,
          lowGain: nm.includes('Deep') || nm.includes('Warm') ? 6 : nm.includes('Telephone') ? -14 : (i % 5) - 1,
          midGain: nm.includes('Radio') || nm.includes('Crisp') ? 4 : nm.includes('Telephone') ? 9 : 1,
          highGain: nm.includes('Crisp') ? 5 : nm.includes('Telephone') ? -10 : (i % 4),
          reverb: nm.includes('Hall') || nm.includes('Chamber') || cat === 'Space' ? 0.58 : 0.14,
          delay: nm.includes('Echo') || nm.includes('Tape') || nm.includes('Arena') ? 0.35 : 0.05,
        },
      });
      i++;
    }
  }
  return out;
})();

// =========================================================================
// 104 PROCEDURAL SOUND EFFECTS (ROYALTY-FREE WEB AUDIO SYNTHESIS)
// =========================================================================
const SFX_CATS = ['Whoosh', 'Impact', 'Riser', 'UI Click', 'Chime', 'Camera', 'Atmosphere', 'Bass Drop'];
const SFX_VARIANTS = ['Subtle', 'Crisp', 'Deep', 'Silver', 'Gold', 'Wide', 'Fast', 'Slow', 'Dark', 'Bright', 'Punch', 'Airy', 'Pro'];

export const SFX_PRESETS: GenericPreset[] = (() => {
  const out: GenericPreset[] = [];
  let i = 1;
  for (const cat of SFX_CATS) {
    for (const v of SFX_VARIANTS) {
      out.push({
        id: `sfx-${i}`,
        name: `${v} ${cat}`,
        category: cat,
        tier: i <= 52 ? 'free' : 'pro',
        params: {
          type: cat.toLowerCase(),
          freq: 80 + (i * 19) % 720,
          duration: cat === 'UI Click' || cat === 'Camera' ? 0.12 : cat === 'Riser' ? 1.4 : cat === 'Atmosphere' ? 1.8 : 0.55,
        },
      });
      i++;
    }
  }
  return out;
})();

// =========================================================================
// 104 THUMBNAIL TEMPLATES
// =========================================================================
const THUMB_CATS = ['YouTube', 'Shorts', 'Luxury', 'Automotive', 'Tech', 'Documentary', 'Music', 'Podcast'];
const THUMB_STYLES = ['Gold Split', 'Silver Frame', 'Obsidian Bold', 'Editorial Left', 'Center Crown', 'Bottom Scrim', 'Dual Contrast', 'Film Border', 'Minimal Quote', 'Diagonal Cut', 'Spotlight', 'Clean Box', 'Cinema Bar'];

export const THUMBNAIL_TEMPLATES: GenericPreset[] = (() => {
  const out: GenericPreset[] = [];
  let i = 1;
  for (const cat of THUMB_CATS) {
    for (const st of THUMB_STYLES) {
      out.push({
        id: `thm-${i}`,
        name: `${cat} · ${st}`,
        category: cat,
        tier: i <= 52 ? 'free' : 'pro',
        params: {
          align: st.includes('Left') ? 'left' : st.includes('Right') ? 'right' : 'center',
          accent: st.includes('Gold') || cat === 'Luxury' ? '#D4AF37' : st.includes('Silver') ? '#C8CED6' : '#F4F3EF',
          bg: i % 3 === 0 ? 'car' : i % 3 === 1 ? 'city' : 'cinema',
          scrim: st.includes('Bottom') ? 'bottom' : 'full',
          border: st.includes('Frame') || st.includes('Border'),
          headline: `${cat.toUpperCase()} MASTERCLASS`,
          subline: 'Crafted in NOIRX Studio',
        },
      });
      i++;
    }
  }
  return out;
})();

// =========================================================================
// 104 STICKERS & GRAPHIC MARKS
// =========================================================================
export const STICKER_GRAPHICS: Array<{ id: string; label: string; glyph: string; category: string }> = [
  '★', '✦', '✧', '♛', '♚', '◆', '◇', '◈', '▲', '△', '●', '○', '◎', '⚡', '🔥', '✨',
  '🎬', '🎥', '🎞', '🎧', '🎙', '🎵', '🎶', '📸', '💡', '🏆', '🥇', '🚀', '💎', '👑', '⭐', '🌟',
  '▶', '⏸', '⏹', '⏭', '⏮', '🔊', '🔇', '🎯', '🔔', '📍', '📌', '🖤', '🤍', '💛', '💯', '✅',
  '↗', '↘', '↙', '↖', '➝', '➜', '⟶', '↔', '↕', '∞', '§', '※', '†', '‡', '⊕', '⊗',
  '🏎', '🚗', '🛞', '🏁', '🌆', '🌃', '🌙', '☀', '⛈', '❄', '🌊', '🌪', '⚠', '🔒', '🔓', '©',
  '®', '™', '№', '01', '02', '03', '4K', 'HD', '60F', 'RAW', 'PRO', 'VIP', 'NEW', 'TOP', 'REC', 'LIVE',
  'LIVE•', 'CUT', 'FX', 'LUT', 'SFX', 'VOX', 'SRT', 'VTT',
].map((glyph, i) => ({
  id: `stk-${i + 1}`,
  label: `Mark ${i + 1}`,
  glyph,
  category: i < 16 ? 'Geometry' : i < 48 ? 'Creator' : i < 64 ? 'Directional' : i < 80 ? 'Scene' : 'Labels',
}));

// =========================================================================
// 108 LANGUAGES (with honest transcription note)
// =========================================================================
export const LANGUAGES_100: Array<{ code: string; name: string; native: string; priority?: boolean }> = [
  { code: 'en-US', name: 'English (US)', native: 'English', priority: true },
  { code: 'en-GB', name: 'English (UK)', native: 'English', priority: true },
  { code: 'ur-PK', name: 'Urdu', native: 'اردو', priority: true },
  { code: 'ur-Latn', name: 'Roman Urdu', native: 'Roman Urdu', priority: true },
  { code: 'hi-IN', name: 'Hindi', native: 'हिन्दी', priority: true },
  { code: 'ar-SA', name: 'Arabic', native: 'العربية', priority: true },
  { code: 'es-ES', name: 'Spanish', native: 'Español', priority: true },
  { code: 'fr-FR', name: 'French', native: 'Français', priority: true },
  { code: 'de-DE', name: 'German', native: 'Deutsch', priority: true },
  { code: 'zh-CN', name: 'Chinese (Simplified)', native: '中文', priority: true },
  { code: 'zh-TW', name: 'Chinese (Traditional)', native: '繁體中文', priority: true },
  { code: 'ja-JP', name: 'Japanese', native: '日本語', priority: true },
  { code: 'ko-KR', name: 'Korean', native: '한국어', priority: true },
  { code: 'bn-BD', name: 'Bengali', native: 'বাংলা', priority: true },
  { code: 'pa-PK', name: 'Punjabi', native: 'پنجابی / ਪੰਜਾਬੀ', priority: true },
  { code: 'tr-TR', name: 'Turkish', native: 'Türkçe', priority: true },
  { code: 'pt-BR', name: 'Portuguese (Brazil)', native: 'Português', priority: true },
  { code: 'id-ID', name: 'Indonesian', native: 'Bahasa Indonesia', priority: true },
  { code: 'it-IT', name: 'Italian', native: 'Italiano' },
  { code: 'ru-RU', name: 'Russian', native: 'Русский' },
  { code: 'fa-IR', name: 'Persian (Farsi)', native: 'فارسی' },
  { code: 'ps-AF', name: 'Pashto', native: 'پښتو' },
  { code: 'sd-PK', name: 'Sindhi', native: 'سنڌي' },
  { code: 'ta-IN', name: 'Tamil', native: 'தமிழ்' },
  { code: 'te-IN', name: 'Telugu', native: 'తెలుగు' },
  { code: 'ml-IN', name: 'Malayalam', native: 'മലയാളം' },
  { code: 'mr-IN', name: 'Marathi', native: 'मराठी' },
  { code: 'gu-IN', name: 'Gujarati', native: 'ગુજરાતી' },
  { code: 'kn-IN', name: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'ne-NP', name: 'Nepali', native: 'नेपाली' },
  { code: 'si-LK', name: 'Sinhala', native: 'සිංහල' },
  { code: 'ms-MY', name: 'Malay', native: 'Bahasa Melayu' },
  { code: 'th-TH', name: 'Thai', native: 'ไทย' },
  { code: 'vi-VN', name: 'Vietnamese', native: 'Tiếng Việt' },
  { code: 'fil-PH', name: 'Filipino', native: 'Tagalog' },
  { code: 'nl-NL', name: 'Dutch', native: 'Nederlands' },
  { code: 'pl-PL', name: 'Polish', native: 'Polski' },
  { code: 'sv-SE', name: 'Swedish', native: 'Svenska' },
  { code: 'no-NO', name: 'Norwegian', native: 'Norsk' },
  { code: 'da-DK', name: 'Danish', native: 'Dansk' },
  { code: 'fi-FI', name: 'Finnish', native: 'Suomi' },
  { code: 'el-GR', name: 'Greek', native: 'Ελληνικά' },
  { code: 'he-IL', name: 'Hebrew', native: 'עברית' },
  { code: 'cs-CZ', name: 'Czech', native: 'Čeština' },
  { code: 'sk-SK', name: 'Slovak', native: 'Slovenčina' },
  { code: 'hu-HU', name: 'Hungarian', native: 'Magyar' },
  { code: 'ro-RO', name: 'Romanian', native: 'Română' },
  { code: 'bg-BG', name: 'Bulgarian', native: 'Български' },
  { code: 'uk-UA', name: 'Ukrainian', native: 'Українська' },
  { code: 'hr-HR', name: 'Croatian', native: 'Hrvatski' },
  { code: 'sr-RS', name: 'Serbian', native: 'Српски' },
  { code: 'sl-SI', name: 'Slovenian', native: 'Slovenščina' },
  { code: 'et-EE', name: 'Estonian', native: 'Eesti' },
  { code: 'lv-LV', name: 'Latvian', native: 'Latviešu' },
  { code: 'lt-LT', name: 'Lithuanian', native: 'Lietuvių' },
  { code: 'is-IS', name: 'Icelandic', native: 'Íslenska' },
  { code: 'ga-IE', name: 'Irish', native: 'Gaeilge' },
  { code: 'cy-GB', name: 'Welsh', native: 'Cymraeg' },
  { code: 'ca-ES', name: 'Catalan', native: 'Català' },
  { code: 'eu-ES', name: 'Basque', native: 'Euskara' },
  { code: 'gl-ES', name: 'Galician', native: 'Galego' },
  { code: 'pt-PT', name: 'Portuguese (Portugal)', native: 'Português' },
  { code: 'sw-KE', name: 'Swahili', native: 'Kiswahili' },
  { code: 'am-ET', name: 'Amharic', native: 'አማርኛ' },
  { code: 'ha-NG', name: 'Hausa', native: 'Hausa' },
  { code: 'yo-NG', name: 'Yoruba', native: 'Yorùbá' },
  { code: 'ig-NG', name: 'Igbo', native: 'Igbo' },
  { code: 'zu-ZA', name: 'Zulu', native: 'isiZulu' },
  { code: 'af-ZA', name: 'Afrikaans', native: 'Afrikaans' },
  { code: 'so-SO', name: 'Somali', native: 'Soomaali' },
  { code: 'az-AZ', name: 'Azerbaijani', native: 'Azərbaycanca' },
  { code: 'kk-KZ', name: 'Kazakh', native: 'Қазақша' },
  { code: 'uz-UZ', name: 'Uzbek', native: 'Oʻzbekcha' },
  { code: 'ky-KG', name: 'Kyrgyz', native: 'Кыргызча' },
  { code: 'tg-TJ', name: 'Tajik', native: 'Тоҷикӣ' },
  { code: 'tk-TM', name: 'Turkmen', native: 'Türkmençe' },
  { code: 'hy-AM', name: 'Armenian', native: 'Հայերեն' },
  { code: 'ka-GE', name: 'Georgian', native: 'ქართული' },
  { code: 'mn-MN', name: 'Mongolian', native: 'Монгол' },
  { code: 'my-MM', name: 'Burmese', native: 'မြန်မာစာ' },
  { code: 'km-KH', name: 'Khmer', native: 'ខ្មែរ' },
  { code: 'lo-LA', name: 'Lao', native: 'ລາວ' },
  { code: 'bo-CN', name: 'Tibetan', native: 'བོད་ཡིག' },
  { code: 'ug-CN', name: 'Uyghur', native: 'ئۇيغۇرچە' },
  { code: 'be-BY', name: 'Belarusian', native: 'Беларуская' },
  { code: 'mk-MK', name: 'Macedonian', native: 'Македонски' },
  { code: 'sq-AL', name: 'Albanian', native: 'Shqip' },
  { code: 'bs-BA', name: 'Bosnian', native: 'Bosanski' },
  { code: 'mt-MT', name: 'Maltese', native: 'Malti' },
  { code: 'lb-LU', name: 'Luxembourgish', native: 'Lëtzebuergesch' },
  { code: 'ku-TR', name: 'Kurdish', native: 'Kurdî' },
  { code: 'ckb-IQ', name: 'Sorani Kurdish', native: 'سۆرانی' },
  { code: 'dv-MV', name: 'Dhivehi', native: 'ދިވެހި' },
  { code: 'as-IN', name: 'Assamese', native: 'অসমীয়া' },
  { code: 'or-IN', name: 'Odia', native: 'ଓଡ଼ିଆ' },
  { code: 'sa-IN', name: 'Sanskrit', native: 'संस्कृतम्' },
  { code: 'bho-IN', name: 'Bhojpuri', native: 'भोजपुरी' },
  { code: 'mai-IN', name: 'Maithili', native: 'मैथिली' },
  { code: 'jv-ID', name: 'Javanese', native: 'Basa Jawa' },
  { code: 'su-ID', name: 'Sundanese', native: 'Basa Sunda' },
  { code: 'ceb-PH', name: 'Cebuano', native: 'Cebuano' },
  { code: 'ht-HT', name: 'Haitian Creole', native: 'Kreyòl ayisyen' },
  { code: 'la-VA', name: 'Latin', native: 'Latina' },
  { code: 'eo-001', name: 'Esperanto', native: 'Esperanto' },
  { code: 'mi-NZ', name: 'Maori', native: 'Māori' },
  { code: 'haw-US', name: 'Hawaiian', native: 'ʻŌlelo Hawaiʻi' },
  { code: 'sm-WS', name: 'Samoan', native: 'Gagana Sāmoa' },
  { code: 'xh-ZA', name: 'Xhosa', native: 'isiXhosa' },
];

// =========================================================================
// ASPECT RATIO PRESETS
// =========================================================================
export const ASPECT_PRESETS: AspectPreset[] = [
  { id: '16:9', label: '16:9', ratio: '16:9', width: 1280, height: 720, platform: 'YouTube / Desktop' },
  { id: '9:16', label: '9:16', ratio: '9:16', width: 720, height: 1280, platform: 'Shorts / TikTok / Reels' },
  { id: '1:1', label: '1:1', ratio: '1:1', width: 1080, height: 1080, platform: 'Instagram / Square' },
  { id: '4:5', label: '4:5', ratio: '4:5', width: 864, height: 1080, platform: 'Instagram Portrait' },
  { id: '5:4', label: '5:4', ratio: '5:4', width: 1080, height: 864, platform: 'Editorial Print' },
  { id: '3:4', label: '3:4', ratio: '3:4', width: 810, height: 1080, platform: 'Vertical Feed' },
  { id: '4:3', label: '4:3', ratio: '4:3', width: 1080, height: 810, platform: 'Classic Cinema / BiliBili' },
  { id: '3:2', label: '3:2', ratio: '3:2', width: 1200, height: 800, platform: 'DSLR Photography' },
  { id: '2:3', label: '2:3', ratio: '2:3', width: 800, height: 1200, platform: 'Poster / Pinterest' },
  { id: '21:9', label: '21:9', ratio: '21:9', width: 1470, height: 630, platform: 'Ultrawide Cinema' },
  { id: '9:21', label: '9:21', ratio: '9:21', width: 540, height: 1260, platform: 'Tall Mobile Banner' },
  { id: 'custom', label: 'Custom', ratio: 'custom', width: 1280, height: 720, platform: 'Custom Dimensions' },
];
