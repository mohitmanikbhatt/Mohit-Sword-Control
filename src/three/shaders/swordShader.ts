import * as THREE from 'three';

export function createSwordShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uShimmer: { value: 0 },
      uPrimary: { value: new THREE.Color(0.12, 0.95, 0.55) },
      uSecondary: { value: new THREE.Color(1.0, 0.74, 0.28) },
      uHot: { value: new THREE.Color(1.0, 0.98, 0.88) },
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
      uniform vec3 uPrimary;
      uniform vec3 uSecondary;
      uniform vec3 uHot;

      varying vec2 vUv;
      varying float vSeed;
      varying float vClose;

      void main() {
        float tipGlow = smoothstep(0.18, 1.0, vUv.y);
        float coreMask = smoothstep(0.28, 1.0, vUv.x);

        // Smooth traveling Qi highlight from hilt to tip
        float wave = 0.5 + 0.5 * sin(vUv.y * 7.0 - uTime * 3.8 + vSeed * 18.0);
        float glint = 0.92 + 0.08 * sin(uTime * 2.8 + vSeed * 40.0);

        vec3 color = mix(uPrimary, uSecondary, clamp(coreMask * 0.42 + tipGlow * 0.34, 0.0, 1.0));
        color = mix(color, uHot, pow(tipGlow * coreMask, 2.2) * (0.22 + 0.14 * wave));
        color = mix(color, uSecondary * 1.08, fract(vSeed * 7.13) * 0.14);

        // Subtle edge resonance glow without blowing out overlapping blades
        float edgeFactor = 1.0 - coreMask;
        float closeGlow = vClose * edgeFactor * 0.48;
        color = color + uPrimary * closeGlow;

        float intensity = (0.31 + tipGlow * 0.28 + uShimmer * 0.14 + wave * 0.05) * glint;
        float alpha = clamp(0.42 + tipGlow * 0.28, 0.0, 0.88);

        gl_FragColor = vec4(color * intensity, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}
