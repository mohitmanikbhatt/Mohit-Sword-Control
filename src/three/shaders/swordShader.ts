import * as THREE from 'three';

export function createSwordShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uShimmer: { value: 0 },
      uExpression: { value: 0.15 },
      uGlowBoost: { value: 1.0 },
      uPrimary: { value: new THREE.Color(0.05, 0.88, 1.0) },
      uSecondary: { value: new THREE.Color(1.0, 0.78, 0.3) },
      uHot: { value: new THREE.Color(0.9, 0.98, 1.0) },
    },
    vertexShader: /* glsl */ `
      attribute float aSeed;
      attribute float aClose;

      varying vec2 vUv;
      varying float vSeed;
      varying float vClose;

      void main() {
        vUv = uv;
        vSeed = aSeed;
        vClose = aClose;

        #ifdef USE_INSTANCING
          vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        #else
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        #endif

        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uShimmer;
      uniform float uExpression;
      uniform float uGlowBoost;
      uniform vec3 uPrimary;
      uniform vec3 uSecondary;
      uniform vec3 uHot;

      varying vec2 vUv;
      varying float vSeed;
      varying float vClose;

      void main() {
        float tipGlow = smoothstep(0.16, 1.0, vUv.y);
        float coreMask = smoothstep(0.32, 1.0, vUv.x);
        float edgeRim = 1.0 - smoothstep(0.08, 0.45, vUv.x);

        float waveSpeed = 4.0 + uExpression * 3.2;
        float wave = 0.5 + 0.5 * sin(vUv.y * 9.0 - uTime * waveSpeed + vSeed * 18.0);
        float glint = 0.9 + 0.1 * sin(uTime * 3.2 + vSeed * 40.0);

        // Jewel-like blade gradient: luminous primary edge + secondary core + white-hot tip
        vec3 color = mix(uPrimary, uSecondary, clamp(coreMask * 0.48 + tipGlow * 0.32 + uExpression * 0.12, 0.0, 1.0));
        color += uPrimary * edgeRim * 0.32;
        color = mix(color, uHot, pow(tipGlow * coreMask, 2.0) * (0.28 + 0.2 * wave + uExpression * 0.16));
        color = mix(color, uSecondary * 1.08, fract(vSeed * 7.13) * 0.12);

        float closeGlow = vClose * (1.0 - coreMask) * 0.45;
        color += uPrimary * closeGlow;

        float intensity = (0.33 + tipGlow * 0.29 + uShimmer * 0.15 + uExpression * 0.15 + wave * 0.06) * glint * uGlowBoost;
        float alpha = clamp((0.44 + tipGlow * 0.28 + uExpression * 0.08) * min(1.25, uGlowBoost), 0.0, 0.95);

        gl_FragColor = vec4(color * intensity, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}
