import * as THREE from 'three';

const AURORA_PALETTES = {
  emerald: [new THREE.Color(0x16f296), new THREE.Color(0x28b8ff)],
  arctic: [new THREE.Color(0x5ae2ff), new THREE.Color(0xb84dff)],
  solar: [new THREE.Color(0xffcf54), new THREE.Color(0xff4f7b)]
};

export class AuroraSystem {
  constructor(scene) {
    this.scene = scene;
    this.enabled = true;
    this.intensity = 0.85;

    this.uniforms = {
      uTime: { value: 0 },
      uIntensity: { value: 0.85 },
      uColorA: { value: AURORA_PALETTES.emerald[0].clone() },
      uColorB: { value: AURORA_PALETTES.emerald[1].clone() }
    };

    const geo = new THREE.CylinderGeometry(72, 82, 28, 72, 16, true, Math.PI * 0.68, Math.PI * 0.92);
    const mat = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 p = position;
          p.x += sin(uv.x * 12.0 + uTime * 0.55) * 2.4;
          p.z += cos(uv.x * 9.0 + uTime * 0.42) * 2.2;
          p.y += sin(uv.x * 6.0 - uTime * 0.35) * 1.4;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uIntensity;
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        varying vec2 vUv;
        void main() {
          float curtain = sin(vUv.x * 24.0 + uTime * 0.8) * 0.5 + 0.5;
          float shimmer = sin(vUv.x * 48.0 - uTime * 1.35) * 0.5 + 0.5;
          float band = mix(curtain, shimmer, 0.45);
          float vertFade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.35, vUv.y);
          float edgeFade = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
          float alpha = pow(band, 1.35) * vertFade * edgeFade * uIntensity * 0.72;
          vec3 col = mix(uColorA, uColorB, vUv.y * 0.8 + shimmer * 0.25);
          gl_FragColor = vec4(col, alpha);
        }
      `
    });

    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.position.set(0, 26, -10);
    this.scene.add(this.mesh);
  }

  setEnabled(on) {
    this.enabled = Boolean(on);
    this.mesh.visible = this.enabled;
  }

  setPalette(name) {
    const pal = AURORA_PALETTES[name] || AURORA_PALETTES.emerald;
    this.uniforms.uColorA.value.copy(pal[0]);
    this.uniforms.uColorB.value.copy(pal[1]);
  }

  setIntensity(val01) {
    this.intensity = THREE.MathUtils.clamp(val01, 0, 1);
    this.uniforms.uIntensity.value = this.intensity;
  }

  update(elapsed) {
    if (!this.enabled) return;
    this.uniforms.uTime.value = elapsed;
  }
}
