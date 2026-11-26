export interface CoreStagePreset {
  slideIndex: number;
  label: string;
  /** Desktop horizontal offset in Three.js world units (negative = left, positive = right) */
  xDesktop: number;
  /** Desktop vertical offset in Three.js world units */
  yDesktop: number;
  /** Camera Z distance */
  cameraZ: number;
  /** 3D Simplex noise spatial frequency */
  distortionFreq: number;
  /** 3D Simplex noise displacement amplitude */
  distortionAmp: number;
  /** Target Y rotation in radians */
  rotationY: number;
  /** Core scale multiplier */
  scale: number;
  /** Fresnel rim RGB tint [0..1] for Dark mode */
  rimColor: [number, number, number];
  /** Rich solid sculptural RGB tint [0..1] for Light mode (distinct per slide) */
  lightSolidColor: [number, number, number];
  /** Outer orbital ring opacity (legacy choreography telemetry) */
  ringOpacity: number;
}

/**
 * 17-slide kinetic choreography for the SENTINAL WebGL Intelligence Core.
 * Each slide has distinct position, deformation, dark-mode rim tint, and bold Light-mode solid color.
 */
export const CORE_STAGE_PRESETS: readonly CoreStagePreset[] = [
  // 01: Cover — Hero dead-center Electric Rose Pink solid
  {
    slideIndex: 0,
    label: 'Hero Core',
    xDesktop: 0,
    yDesktop: 0.08,
    cameraZ: 4.8,
    distortionFreq: 1.25,
    distortionAmp: 0.18,
    rotationY: 0,
    scale: 1.08,
    rimColor: [0.98, 0.34, 0.56],
    lightSolidColor: [0.91, 0.16, 0.48],
    ringOpacity: 0.38,
  },
  // 02: Crisis — Vivid Crimson Coral solid
  {
    slideIndex: 1,
    label: 'Threat Anomaly',
    xDesktop: 1.95,
    yDesktop: 0.05,
    cameraZ: 5.1,
    distortionFreq: 2.05,
    distortionAmp: 0.27,
    rotationY: Math.PI * 0.45,
    scale: 0.98,
    rimColor: [1.0, 0.38, 0.34],
    lightSolidColor: [0.92, 0.22, 0.26],
    ringOpacity: 0.44,
  },
  // 03: Part II Divider — Deep Berry Magenta solid
  {
    slideIndex: 2,
    label: 'Act II Core',
    xDesktop: 0,
    yDesktop: 0,
    cameraZ: 5.0,
    distortionFreq: 1.6,
    distortionAmp: 0.24,
    rotationY: Math.PI * 0.85,
    scale: 1.12,
    rimColor: [0.96, 0.28, 0.6],
    lightSolidColor: [0.80, 0.15, 0.58],
    ringOpacity: 0.48,
  },
  // 04: Six Modules — Bold Tangerine Flame solid
  {
    slideIndex: 3,
    label: 'Six Modules',
    xDesktop: -1.9,
    yDesktop: 0.02,
    cameraZ: 5.3,
    distortionFreq: 2.1,
    distortionAmp: 0.3,
    rotationY: Math.PI * 1.2,
    scale: 0.95,
    rimColor: [1.0, 0.45, 0.28],
    lightSolidColor: [0.96, 0.40, 0.12],
    ringOpacity: 0.45,
  },
  // 05: Data Stack — Warm Sunset Apricot-Orange solid
  {
    slideIndex: 4,
    label: 'Data Stack',
    xDesktop: 1.85,
    yDesktop: -0.05,
    cameraZ: 5.5,
    distortionFreq: 1.45,
    distortionAmp: 0.22,
    rotationY: Math.PI * 1.6,
    scale: 0.92,
    rimColor: [0.99, 0.56, 0.22],
    lightSolidColor: [0.95, 0.52, 0.14],
    ringOpacity: 0.38,
  },
  // 06: Four Core Upgrades — Hot Fuchsia Pink solid
  {
    slideIndex: 5,
    label: 'Core Upgrades',
    xDesktop: 0,
    yDesktop: 0.22,
    cameraZ: 5.8,
    distortionFreq: 1.9,
    distortionAmp: 0.24,
    rotationY: Math.PI * 2.0,
    scale: 0.9,
    rimColor: [0.96, 0.36, 0.54],
    lightSolidColor: [0.88, 0.18, 0.54],
    ringOpacity: 0.32,
  },
  // 07: Data Structures — Rich Marigold Amber solid
  {
    slideIndex: 6,
    label: 'Data Structures',
    xDesktop: -1.85,
    yDesktop: 0.08,
    cameraZ: 5.4,
    distortionFreq: 2.0,
    distortionAmp: 0.26,
    rotationY: Math.PI * 2.4,
    scale: 0.94,
    rimColor: [1.0, 0.48, 0.2],
    lightSolidColor: [0.93, 0.58, 0.08],
    ringOpacity: 0.4,
  },
  // 08: Edge Kernel Code — Deep Ruby Rose solid
  {
    slideIndex: 7,
    label: 'Edge Kernel',
    xDesktop: 1.9,
    yDesktop: 0.1,
    cameraZ: 5.6,
    distortionFreq: 1.75,
    distortionAmp: 0.25,
    rotationY: Math.PI * 2.8,
    scale: 0.9,
    rimColor: [0.98, 0.32, 0.58],
    lightSolidColor: [0.78, 0.12, 0.36],
    ringOpacity: 0.36,
  },
  // 09: Part III Divider — Vibrant Watermelon Coral solid
  {
    slideIndex: 8,
    label: 'Act III Receipts',
    xDesktop: 0,
    yDesktop: 0,
    cameraZ: 4.9,
    distortionFreq: 1.85,
    distortionAmp: 0.25,
    rotationY: Math.PI * 3.2,
    scale: 1.14,
    rimColor: [1.0, 0.44, 0.32],
    lightSolidColor: [0.97, 0.28, 0.40],
    ringOpacity: 0.5,
  },
  // 10: 7-Model ROC Showdown — Velvet Plum Rose solid
  {
    slideIndex: 9,
    label: 'Model Showdown',
    xDesktop: -1.9,
    yDesktop: -0.05,
    cameraZ: 5.7,
    distortionFreq: 1.55,
    distortionAmp: 0.22,
    rotationY: Math.PI * 3.6,
    scale: 0.88,
    rimColor: [0.97, 0.3, 0.54],
    lightSolidColor: [0.70, 0.13, 0.42],
    ringOpacity: 0.34,
  },
  // 11: Confusion Matrix — Electric Blood Orange solid
  {
    slideIndex: 10,
    label: 'Confusion Matrix',
    xDesktop: 1.8,
    yDesktop: 0.12,
    cameraZ: 5.9,
    distortionFreq: 1.35,
    distortionAmp: 0.19,
    rotationY: Math.PI * 4.0,
    scale: 0.88,
    rimColor: [0.99, 0.52, 0.24],
    lightSolidColor: [0.96, 0.36, 0.14],
    ringOpacity: 0.32,
  },
  // 12: Live Edge Sandbox — Saturated Neon Rose solid
  {
    slideIndex: 11,
    label: 'Live Sandbox',
    xDesktop: 1.75,
    yDesktop: 0.04,
    cameraZ: 5.4,
    distortionFreq: 2.1,
    distortionAmp: 0.26,
    rotationY: Math.PI * 4.4,
    scale: 0.94,
    rimColor: [0.98, 0.38, 0.46],
    lightSolidColor: [0.94, 0.24, 0.54],
    ringOpacity: 0.44,
  },
  // 13: Integrated Gradients XAI — Golden Persimmon solid
  {
    slideIndex: 12,
    label: 'XAI Gradients',
    xDesktop: -1.8,
    yDesktop: 0.06,
    cameraZ: 5.5,
    distortionFreq: 2.05,
    distortionAmp: 0.29,
    rotationY: Math.PI * 4.8,
    scale: 0.92,
    rimColor: [1.0, 0.58, 0.24],
    lightSolidColor: [0.95, 0.48, 0.10],
    ringOpacity: 0.4,
  },
  // 14: Part IV Divider — Vivid Orchid Berry solid
  {
    slideIndex: 13,
    label: 'Act IV Ship It',
    xDesktop: 0,
    yDesktop: 0,
    cameraZ: 5.0,
    distortionFreq: 1.4,
    distortionAmp: 0.21,
    rotationY: Math.PI * 5.2,
    scale: 1.12,
    rimColor: [0.96, 0.32, 0.56],
    lightSolidColor: [0.82, 0.16, 0.62],
    ringOpacity: 0.48,
  },
  // 15: Hybrid Architecture — Deep Vermilion Sunset solid
  {
    slideIndex: 14,
    label: 'Hybrid Edge',
    xDesktop: 1.85,
    yDesktop: -0.08,
    cameraZ: 5.7,
    distortionFreq: 1.65,
    distortionAmp: 0.24,
    rotationY: Math.PI * 5.6,
    scale: 0.88,
    rimColor: [1.0, 0.46, 0.26],
    lightSolidColor: [0.93, 0.28, 0.20],
    ringOpacity: 0.36,
  },
  // 16: Strategic Roadmap — Electric Sunset Coral-Pink solid
  {
    slideIndex: 15,
    label: 'Roadmap',
    xDesktop: -1.85,
    yDesktop: 0.08,
    cameraZ: 5.6,
    distortionFreq: 1.5,
    distortionAmp: 0.21,
    rotationY: Math.PI * 6.0,
    scale: 0.9,
    rimColor: [0.98, 0.34, 0.52],
    lightSolidColor: [0.95, 0.32, 0.44],
    ringOpacity: 0.38,
  },
  // 17: Conclusion / System Ready — Signature Deep Rose-Tangerine solid
  {
    slideIndex: 16,
    label: 'System Ready',
    xDesktop: 0,
    yDesktop: 0.02,
    cameraZ: 5.8,
    distortionFreq: 1.2,
    distortionAmp: 0.13,
    rotationY: Math.PI * 6.5,
    scale: 1.06,
    rimColor: [1.0, 0.5, 0.24],
    lightSolidColor: [0.92, 0.24, 0.46],
    ringOpacity: 0.44,
  },
];

export function getCoreStagePreset(slideIndex: number): CoreStagePreset {
  const clamped = Math.max(0, Math.min(CORE_STAGE_PRESETS.length - 1, Math.floor(slideIndex)));
  return CORE_STAGE_PRESETS[clamped];
}

export function resolveCoreHorizontalOffset(preset: CoreStagePreset, viewportWidth: number): number {
  if (viewportWidth < 768) {
    return 0;
  }
  if (viewportWidth < 1100) {
    return preset.xDesktop * 0.65;
  }
  return preset.xDesktop;
}
