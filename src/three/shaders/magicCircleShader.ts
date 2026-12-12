import * as THREE from 'three';

export function createMagicCircleMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uPrimary: { value: new THREE.Color(0.25, 0.95, 0.62) },
      uSecondary: { value: new THREE.Color(1.0, 0.84, 0.38) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uOpacity;
      uniform vec3 uPrimary;
      uniform vec3 uSecondary;

      varying vec2 vUv;

      #define PI 3.14159265359

      float ring(float r, float radius, float width) {
        return smoothstep(width, 0.0, abs(r - radius));
      }

      void main() {
        if (uOpacity < 0.01) discard;

        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);
        if (r > 1.0) discard;

        float angle = atan(p.y, p.x);

        float outerRing = ring(r, 0.94, 0.024) + ring(r, 0.86, 0.012);
        float midRing = ring(r, 0.62, 0.018) + ring(r, 0.56, 0.008);
        float innerRing = ring(r, 0.28, 0.014);

        // Rotating Bagua / arcane ticks
        float runeBand = smoothstep(0.63, 0.65, r) * (1.0 - smoothstep(0.83, 0.85, r));
        float ticks = step(0.35, sin(angle * 24.0 + uTime * 1.4)) * runeBand * 0.65;

        // Octagram / twin rotating hexagram geometry
        float hexAngle = mod(angle + uTime * 0.45, PI / 3.0) - PI / 6.0;
        float hexDist = abs(r * cos(hexAngle) - 0.48);
        float hexLine = smoothstep(0.014, 0.0, hexDist) * step(r, 0.62);

        float hexAngle2 = mod(angle - uTime * 0.45 + PI / 6.0, PI / 3.0) - PI / 6.0;
        float hexDist2 = abs(r * cos(hexAngle2) - 0.48);
        float hexLine2 = smoothstep(0.014, 0.0, hexDist2) * step(r, 0.62);

        float pattern = clamp(outerRing + midRing + innerRing + ticks + hexLine + hexLine2, 0.0, 1.5);
        float aura = exp(-abs(r - 0.72) * 5.0) * 0.22;

        vec3 col = mix(uSecondary, uPrimary, smoothstep(0.25, 0.92, r) * 0.45);

        float alpha = clamp((pattern + aura) * uOpacity * 0.58, 0.0, 0.92);
        gl_FragColor = vec4(col * (0.78 + pattern * 0.35), alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}
