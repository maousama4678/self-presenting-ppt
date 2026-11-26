import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  getCoreStagePreset,
  resolveCoreHorizontalOffset,
} from '../utils/intelligenceCoreChoreography';

interface IntelligenceCoreCanvasProps {
  currentSlide: number;
  lightMode?: boolean;
  speechEnergyRef?: React.MutableRefObject<number>;
  isSpeaking?: boolean;
  splitStage?: boolean;
}

const VERTEX_SHADER = `
// 3D Simplex Noise by Ian McEwan, Ashima Arts
vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x, 289.0);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314 * r;}

float snoise(vec3 v){
  const vec2  C = vec2(1.0/6.0, 1.0/3.0);
  const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + 1.0 * C.xxx;
  vec3 x2 = x0 - i2 + 2.0 * C.xxx;
  vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;

  i = mod(i, 289.0);
  vec4 p = permute(permute(permute(
           i.z + vec4(0.0, i1.z, i2.z, 1.0))
         + i.y + vec4(0.0, i1.y, i2.y, 1.0))
         + i.x + vec4(0.0, i1.x, i2.x, 1.0));

  float n_ = 1.0/7.0;
  vec3  ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}

uniform float uNoisePhase;
uniform float uVocalWavePhase;
uniform float uDistortionFreq;
uniform float uDistortionAmp;
uniform float uScrollVelocity;
uniform float uSpeechEnergy;

varying vec3 vNormal;
varying vec3 vWorldPosition;
varying vec3 vLocalPos;
varying float vNoise;
varying float vVocalWave;

void main() {
  vNormal = normalMatrix * normal;
  vec3 pos = position;

  // Monotonic phase integration keeps liquid organic undulation 100% silky and jitter-free
  float freq = min(uDistortionFreq * 0.78, 1.32);
  float amp = min(uDistortionAmp * 0.58, 0.135) + uSpeechEnergy * 0.062;
  float noise = snoise(vec3(
    pos.x * freq,
    pos.y * freq,
    pos.z * freq + uNoisePhase
  ));

  // Expressive smooth harmonic vocal ripples that travel gracefully across the orb while speaking
  float latWave = sin(pos.y * 2.8 - uVocalWavePhase) * 0.65 + cos(pos.x * 2.2 + uVocalWavePhase * 0.72) * 0.35;
  float vocalDisplacement = latWave * uSpeechEnergy * 0.052;

  vNoise = noise;
  vVocalWave = latWave * uSpeechEnergy;
  pos += normal * (noise * amp + vocalDisplacement);

  float drag = uScrollVelocity * 0.024;
  pos.y -= drag * (pos.y + 1.5);

  vLocalPos = pos;
  vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
  vWorldPosition = worldPosition.xyz;
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`;

const FRAGMENT_SHADER = `
uniform float uColorPhase;
uniform vec3 uRimColor;
uniform vec3 uBaseColor;
uniform vec3 uSolidColor;
uniform float uCoreBrightness;
uniform float uLightMode;
uniform float uSpeechEnergy;

varying vec3 vNormal;
varying vec3 vWorldPosition;
varying vec3 vLocalPos;
varying float vNoise;
varying float vVocalWave;

vec3 sunsetSpectrum(float t) {
  vec3 cHotPink   = vec3(0.96, 0.25, 0.62);  // Vibrant Electric Rose Pink
  vec3 cCoral     = vec3(1.00, 0.38, 0.42);  // Luminous Sunset Coral
  vec3 cTangerine = vec3(1.00, 0.50, 0.16);  // Glowing Tangerine Orange
  vec3 cAmberGold = vec3(1.00, 0.74, 0.28);  // Warm Solar Apricot-Gold

  float p = fract(t) * 4.0;
  if (p < 1.0) return mix(cHotPink, cCoral, smoothstep(0.0, 1.0, p));
  if (p < 2.0) return mix(cCoral, cTangerine, smoothstep(0.0, 1.0, p - 1.0));
  if (p < 3.0) return mix(cTangerine, cAmberGold, smoothstep(0.0, 1.0, p - 2.0));
  return mix(cAmberGold, cHotPink, smoothstep(0.0, 1.0, p - 3.0));
}

void main() {
  vec3 viewDirectionW = normalize(cameraPosition - vWorldPosition);
  vec3 nrm = normalize(vNormal);
  float ndotv = clamp(dot(viewDirectionW, nrm), 0.0, 1.0);
  float fresnelTerm = 1.0 - ndotv;

  // Flowing multi-axis pink-to-orange sunset iridescence for Dark mode
  float anglePhase = atan(vLocalPos.y, vLocalPos.x) * 0.15915494 + 0.5;
  float phase = anglePhase + vLocalPos.z * 0.2 + vNoise * 0.28 + uColorPhase;
  vec3 primaryHue = sunsetSpectrum(phase);
  vec3 secondaryHue = sunsetSpectrum(phase + 0.32);

  vec3 iridescentHue = mix(primaryHue, mix(secondaryHue, uRimColor, 0.22), fresnelTerm * 0.58);

  float rim = pow(fresnelTerm, 1.95);
  float auraSheen = pow(fresnelTerm, 1.12);
  float peakHighlight = pow(fresnelTerm, 4.4) * (uCoreBrightness + uSpeechEnergy * 0.34);

  float vocalGlowBand = smoothstep(-0.15, 0.75, vVocalWave) * uSpeechEnergy * 0.34;
  float crestGlow = smoothstep(-0.2, 0.75, vNoise) * (0.24 + uSpeechEnergy * 0.24) + vocalGlowBand;
  vec3 interiorTint = mix(
    uBaseColor,
    primaryHue * (0.30 + uSpeechEnergy * 0.26),
    clamp(crestGlow + auraSheen * 0.36, 0.0, 1.0)
  );
  vec3 darkColor = interiorTint
    + iridescentHue * rim * (1.28 + uSpeechEnergy * 0.52)
    + vec3(1.0, 0.93, 0.88) * peakHighlight;

  // Light mode: Rich, saturated, solid sculptural ceramic/lacquer finish tinted per slide
  vec3 keyDir = normalize(vec3(0.55, 0.72, 0.82));
  vec3 fillDir = normalize(vec3(-0.68, -0.35, 0.52));
  float keyDiff = clamp(dot(nrm, keyDir) * 0.5 + 0.5, 0.0, 1.0);
  float fillDiff = clamp(dot(nrm, fillDir) * 0.5 + 0.5, 0.0, 1.0);
  vec3 halfVec = normalize(keyDir + viewDirectionW);
  float spec = pow(clamp(dot(nrm, halfVec), 0.0, 1.0), 22.0);

  vec3 deepShadow = uSolidColor * vec3(0.54, 0.42, 0.50);
  vec3 brightBody = mix(uSolidColor, uSolidColor * 1.14 + vec3(0.08, 0.04, 0.02), keyDiff);
  vec3 solidLit = mix(deepShadow, brightBody, smoothstep(0.12, 0.92, keyDiff));
  solidLit += uSolidColor * fillDiff * 0.18;
  // Subtle harmonic highlight on vocal crests + crisp warm studio specular
  solidLit += mix(uSolidColor, vec3(1.0, 0.76, 0.62), 0.48) * vocalGlowBand * 0.55;
  solidLit += mix(uSolidColor, vec3(1.0, 0.92, 0.88), 0.55) * spec * (0.36 + uSpeechEnergy * 0.22);
  solidLit += mix(uSolidColor, primaryHue, 0.35) * pow(fresnelTerm, 2.4) * (0.38 + uSpeechEnergy * 0.24);

  vec3 finalColor = mix(darkColor, solidLit, clamp(uLightMode, 0.0, 1.0));
  gl_FragColor = vec4(finalColor, 1.0);
}
`;

const _targetRim = new THREE.Color();
const _targetBase = new THREE.Color();
const _targetSolid = new THREE.Color();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const IntelligenceCoreCanvas: React.FC<IntelligenceCoreCanvasProps> = ({
  currentSlide,
  lightMode = false,
  speechEnergyRef,
  isSpeaking = false,
  splitStage = false,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const slideRef = useRef<number>(currentSlide);
  const lightModeRef = useRef<boolean>(lightMode);
  const isSpeakingRef = useRef<boolean>(isSpeaking);
  const splitStageRef = useRef<boolean>(splitStage);
  const externalEnergyRef = useRef<React.MutableRefObject<number> | undefined>(speechEnergyRef);
  const velocityImpulseRef = useRef<number>(0);

  useEffect(() => {
    const deltaSlide = currentSlide - slideRef.current;
    if (deltaSlide !== 0) {
      velocityImpulseRef.current = THREE.MathUtils.clamp(deltaSlide * 6.5, -12, 12);
    }
    slideRef.current = currentSlide;
  }, [currentSlide]);

  useEffect(() => {
    lightModeRef.current = lightMode;
  }, [lightMode]);

  useEffect(() => {
    isSpeakingRef.current = isSpeaking;
  }, [isSpeaking]);

  useEffect(() => {
    splitStageRef.current = splitStage;
  }, [splitStage]);

  useEffect(() => {
    externalEnergyRef.current = speechEnergyRef;
  }, [speechEnergyRef]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);

    const domEl = renderer.domElement;
    domEl.setAttribute('data-testid', 'intelligence-core-canvas');
    domEl.style.width = '100%';
    domEl.style.height = '100%';
    domEl.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(domEl);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, 4.8);

    // Pure Minimal Intelligence Core Group:
    // (1) Sculptural Simplex Liquid Sunset Orb + (2) Subtle Ambient Micro-Dust Field (zero rings)
    const coreGroup = new THREE.Group();
    scene.add(coreGroup);

    // 1. Primary Silhouette: High-res 3D Simplex Noise Fresnel Pink-to-Orange Liquid Core
    const sphereSegments = isSoftwareGl ? 88 : 128;
    const coreGeo = new THREE.SphereGeometry(1.24, sphereSegments, sphereSegments);
    const uniforms = {
      uNoisePhase: { value: 0 },
      uVocalWavePhase: { value: 0 },
      uColorPhase: { value: 0 },
      uDistortionFreq: { value: 1.25 },
      uDistortionAmp: { value: 0.18 },
      uScrollVelocity: { value: 0 },
      uSpeechEnergy: { value: 0 },
      uRimColor: { value: new THREE.Color(0.98, 0.36, 0.56) },
      uBaseColor: { value: new THREE.Color(0.06, 0.018, 0.042) },
      uSolidColor: { value: new THREE.Color(0.91, 0.16, 0.48) },
      uCoreBrightness: { value: 0.44 },
      uLightMode: { value: 0 },
    };

    const coreMat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreGroup.add(coreMesh);

    // 2. Minimal Accent Detail: Whisper-soft Pink-to-Orange ambient dust particles
    const particleCount = 140;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sunsetPalette = [
      new THREE.Color(0xec4899), // Hot Pink
      new THREE.Color(0xfb7185), // Rose Coral
      new THREE.Color(0xf97316), // Tangerine Orange
      new THREE.Color(0xfbbf24), // Warm Solar Amber
    ];
    for (let i = 0; i < particleCount; i++) {
      const r = 1.92 + ((i * 73) % 100) * 0.024;
      const theta = i * 2.3999632;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / particleCount);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
      const swatch = sunsetPalette[i % sunsetPalette.length];
      colors[i * 3] = swatch.r;
      colors[i * 3 + 1] = swatch.g;
      colors[i * 3 + 2] = swatch.b;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    dustGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const dustMat = new THREE.PointsMaterial({
      vertexColors: true,
      size: 0.022,
      transparent: true,
      opacity: 0.44,
      sizeAttenuation: true,
    });
    const dustField = new THREE.Points(dustGeo, dustMat);
    coreGroup.add(dustField);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Mouse parallax target
    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 0.24;
      pointerY = (e.clientY / window.innerHeight - 0.5) * -0.18;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };
    domEl.addEventListener('webglcontextlost', onContextLost, false);
    domEl.addEventListener('webglcontextrestored', onContextRestored, false);

    // Render loop with mandatory software-WebGL afterDraw pacing
    const startMs = performance.now();
    let prevMs = startMs;
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 6);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 6);
      } else {
        frameId = window.setTimeout(cb, 90);
      }
    };

    const tick = () => {
      if (disposed) return;

      const nowMs = performance.now();
      const dt = Math.min((nowMs - prevMs) * 0.001, 0.1);
      prevMs = nowMs;
      const elapsed = (nowMs - startMs) * 0.001;
      const preset = getCoreStagePreset(slideRef.current);
      const isLight = lightModeRef.current;

      const baseOffsetX = splitStageRef.current
        ? window.innerWidth >= 1024
          ? -1.28
          : 0
        : resolveCoreHorizontalOffset(preset, window.innerWidth);
      const targetX = baseOffsetX + pointerX;
      const targetY = (splitStageRef.current ? 0.04 : preset.yDesktop) + pointerY;
      const dampLambda = isSoftwareGl ? 6.5 : 4.2;

      const rawSpeechEnergy = isSpeakingRef.current
        ? Math.min(1, Math.max(0.22, externalEnergyRef.current?.current ?? 0.5))
        : 0;
      // Silky asymmetric vocal envelope: expressive smooth rise, liquid velvet decay
      const speechLambda = rawSpeechEnergy > uniforms.uSpeechEnergy.value ? 4.4 : 2.3;
      uniforms.uSpeechEnergy.value = THREE.MathUtils.damp(
        uniforms.uSpeechEnergy.value,
        rawSpeechEnergy,
        speechLambda,
        dt
      );
      const speechBoost = uniforms.uSpeechEnergy.value;

      if (!prefersReducedMotion) {
        // Strictly monotonic phase integration guarantees C1-continuous liquid motion
        uniforms.uNoisePhase.value += dt * (0.36 + speechBoost * 0.58);
        uniforms.uVocalWavePhase.value += dt * (1.8 + speechBoost * 3.4);
        uniforms.uColorPhase.value += dt * (0.075 + speechBoost * 0.13);

        coreMesh.rotation.x += dt * (0.1 + speechBoost * 0.18);
        coreMesh.rotation.z += dt * (0.075 + speechBoost * 0.14);

        dustField.rotation.y += dt * (0.04 + speechBoost * 0.16);
        dustField.rotation.x = Math.sin(elapsed * 0.85) * speechBoost * 0.12;
      }

      // Expressive vocal breathing scale + gentle vertical levitation while speaking
      const vocalLift = !prefersReducedMotion ? Math.sin(elapsed * 2.6) * speechBoost * 0.065 : 0;
      coreGroup.position.x = THREE.MathUtils.damp(coreGroup.position.x, targetX, dampLambda, dt);
      coreGroup.position.y = THREE.MathUtils.damp(
        coreGroup.position.y,
        targetY + vocalLift,
        dampLambda,
        dt
      );
      coreGroup.rotation.y = THREE.MathUtils.damp(
        coreGroup.rotation.y,
        preset.rotationY,
        dampLambda * 0.75,
        dt
      );

      const vocalPulseBreath =
        !prefersReducedMotion ? (0.5 + 0.5 * Math.sin(elapsed * 3.8)) * speechBoost * 0.045 : 0;
      const stageScaleFactor = splitStageRef.current ? 0.86 : 1;
      const targetScale = preset.scale * stageScaleFactor * (1 + speechBoost * 0.1 + vocalPulseBreath);
      const nextScale = THREE.MathUtils.damp(coreGroup.scale.x, targetScale, 3.8, dt);
      coreGroup.scale.setScalar(nextScale);

      const targetDustScale = 1 + speechBoost * 0.07;
      dustField.scale.setScalar(THREE.MathUtils.damp(dustField.scale.x, targetDustScale, 3.2, dt));

      camera.position.z = THREE.MathUtils.damp(camera.position.z, preset.cameraZ, dampLambda, dt);

      uniforms.uDistortionFreq.value = THREE.MathUtils.damp(
        uniforms.uDistortionFreq.value,
        preset.distortionFreq,
        dampLambda,
        dt
      );
      uniforms.uDistortionAmp.value = THREE.MathUtils.damp(
        uniforms.uDistortionAmp.value,
        preset.distortionAmp,
        dampLambda,
        dt
      );

      // Decay kinetic slide transition drag impulse smoothly back to 0
      velocityImpulseRef.current = THREE.MathUtils.damp(velocityImpulseRef.current, 0, 5.2, dt);
      uniforms.uScrollVelocity.value = velocityImpulseRef.current;

      // Smoothly interpolate sunset rim, base, per-slide solid light color, & light-mode uniforms
      _targetSolid.setRGB(
        preset.lightSolidColor[0],
        preset.lightSolidColor[1],
        preset.lightSolidColor[2]
      );
      if (isLight) {
        _targetRim.setRGB(preset.lightSolidColor[0], preset.lightSolidColor[1], preset.lightSolidColor[2]);
        _targetBase.setRGB(0.98, 0.92, 0.94);
        uniforms.uCoreBrightness.value = THREE.MathUtils.damp(
          uniforms.uCoreBrightness.value,
          0.24,
          dampLambda,
          dt
        );
        uniforms.uLightMode.value = THREE.MathUtils.damp(uniforms.uLightMode.value, 1, dampLambda, dt);
      } else {
        _targetRim.setRGB(preset.rimColor[0], preset.rimColor[1], preset.rimColor[2]);
        _targetBase.setRGB(0.055, 0.016, 0.036);
        uniforms.uCoreBrightness.value = THREE.MathUtils.damp(
          uniforms.uCoreBrightness.value,
          0.44,
          dampLambda,
          dt
        );
        uniforms.uLightMode.value = THREE.MathUtils.damp(uniforms.uLightMode.value, 0, dampLambda, dt);
      }
      const colorLerp = 1 - Math.exp(-dampLambda * dt);
      uniforms.uRimColor.value.lerp(_targetRim, colorLerp);
      uniforms.uBaseColor.value.lerp(_targetBase, colorLerp);
      uniforms.uSolidColor.value.lerp(_targetSolid, colorLerp);

      dustMat.opacity = Math.min(0.75, (isLight ? 0.28 : 0.44) + speechBoost * 0.22);

      if (!contextLost) {
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      domEl.removeEventListener('webglcontextlost', onContextLost);
      domEl.removeEventListener('webglcontextrestored', onContextRestored);

      coreGeo.dispose();
      coreMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      renderer.dispose();
      container.innerHTML = '';
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      data-orb-speaking={isSpeaking ? 'true' : 'false'}
      className="pointer-events-none fixed inset-0 z-0 h-screen w-screen overflow-hidden"
    />
  );
};
