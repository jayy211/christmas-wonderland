import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { getGlowTexture, getMoonTexture } from './textures.js';

export class SceneManager {
  constructor(container) {
    this.container = container;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x07132c, 0.0115);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(46, width / height, 0.2, 260);
    this.camera.position.set(0, 5.8, 17.8);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0, 4.1, 0);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.055;
    this.controls.minDistance = 6.2;
    this.controls.maxDistance = 36;
    this.controls.minPolarAngle = 0.2;
    this.controls.maxPolarAngle = Math.PI * 0.482;
    this.controls.autoRotate = false;
    this.controls.autoRotateSpeed = 0.85;

    this.dimFactor = 1.0;
    this.targetDimFactor = 1.0;
    this.lightingMood = 'cinematic';
    this.snowAccumulation = 0.65;

    this._smokePuffs = [];
    this._cottageLights = [];
    this._starUniforms = { uTime: { value: 0 }, uDim: { value: 1 } };
    this._magicDust = null;
    this._groundMat = null;
    this._snowRimMats = [];

    this._setupLighting();
    this._createSkyDome();
    this._createStars();
    this._createMoon();
    this._createMountains();
    this._createGround();
    this._createOuterTrees();
    this._createCottages();
    this._createAmbientMagicDust();

    this._onResize = this.handleResize.bind(this);
    window.addEventListener('resize', this._onResize);
  }

  _setupLighting() {
    this.hemiLight = new THREE.HemisphereLight(0x6d9bff, 0x162442, 0.72);
    this.scene.add(this.hemiLight);

    // Moon directional light with soft shadows
    this.moonLight = new THREE.DirectionalLight(0xbcd6ff, 1.35);
    this.moonLight.position.set(-22, 28, -24);
    this.moonLight.castShadow = true;
    this.moonLight.shadow.mapSize.set(1024, 1024);
    this.moonLight.shadow.camera.near = 2;
    this.moonLight.shadow.camera.far = 85;
    const d = 22;
    this.moonLight.shadow.camera.left = -d;
    this.moonLight.shadow.camera.right = d;
    this.moonLight.shadow.camera.top = d;
    this.moonLight.shadow.camera.bottom = -d;
    this.moonLight.shadow.bias = -0.0005;
    this.scene.add(this.moonLight);

    // Subtle warm fill near front plaza
    this.warmFill = new THREE.PointLight(0xffb45c, 0.9, 24, 1.5);
    this.warmFill.position.set(4, 3.2, 8.5);
    this.scene.add(this.warmFill);
  }

  _createSkyDome() {
    const geo = new THREE.SphereGeometry(140, 48, 32);
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTopColor: { value: new THREE.Color(0x030716) },
        uMidColor: { value: new THREE.Color(0x0a1a3d) },
        uHorizonColor: { value: new THREE.Color(0x16315e) },
        uDim: { value: 1.0 }
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTopColor;
        uniform vec3 uMidColor;
        uniform vec3 uHorizonColor;
        uniform float uDim;
        varying vec3 vWorldPos;
        void main() {
          float h = normalize(vWorldPos).y;
          vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, max(h, 0.0)));
          col = mix(col, uTopColor, smoothstep(0.24, 0.85, max(h, 0.0)));
          col *= mix(0.28, 1.0, uDim);
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    this.skyMat = mat;
    const sky = new THREE.Mesh(geo, mat);
    this.scene.add(sky);
  }

  _createStars() {
    const count = 1400;
    const positions = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    const sizes = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    const palette = [
      new THREE.Color(0xffffff),
      new THREE.Color(0xd6ebff),
      new THREE.Color(0xffe7ad),
      new THREE.Color(0xffd2a1)
    ];

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(0.08 + Math.random() * 0.92); // upper hemisphere
      const r = 112 + Math.random() * 18;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      phases[i] = Math.random() * Math.PI * 2;
      sizes[i] = 1.6 + Math.random() * 3.4;

      const c = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: this._starUniforms,
      vertexShader: `
        attribute float aPhase;
        attribute float aSize;
        attribute vec3 aColor;
        uniform float uTime;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vColor = aColor;
          vAlpha = 0.45 + 0.55 * sin(uTime * 1.9 + aPhase);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * (160.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        uniform float uDim;
        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          float glow = smoothstep(0.5, 0.05, dist);
          gl_FragColor = vec4(vColor, glow * vAlpha * mix(0.65, 1.0, uDim));
        }
      `
    });

    const stars = new THREE.Points(geo, mat);
    this.scene.add(stars);
  }

  _createMoon() {
    const moonGroup = new THREE.Group();
    moonGroup.position.set(-28, 32, -46);

    const moonMat = new THREE.MeshBasicMaterial({
      map: getMoonTexture(),
      color: 0xf4f8ff
    });
    const moonMesh = new THREE.Mesh(new THREE.SphereGeometry(3.8, 32, 32), moonMat);
    moonGroup.add(moonMesh);

    const haloMat = new THREE.SpriteMaterial({
      map: getGlowTexture('rgba(235,245,255,0.9)', 'rgba(155,195,255,0.34)'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const halo = new THREE.Sprite(haloMat);
    halo.scale.set(22, 22, 1);
    moonGroup.add(halo);

    this.moonHalo = halo;
    this.scene.add(moonGroup);
  }

  _createMountains() {
    // Ring of snow-capped alpine mountains
    const ringGeo = new THREE.BufferGeometry();
    const segments = 96;
    const rings = 5;
    const positions = [];
    const colors = [];
    const indices = [];

    const snowColor = new THREE.Color(0xdce9ff);
    const rockColor = new THREE.Color(0x1f2d49);

    for (let r = 0; r <= rings; r++) {
      const t = r / rings;
      const radius = 38 + t * 52;
      for (let s = 0; s <= segments; s++) {
        const angle = (s / segments) * Math.PI * 2;
        const n1 = Math.sin(angle * 5 + 0.4) * 3.5 + Math.cos(angle * 9 - 1.1) * 2.2;
        const n2 = Math.sin(angle * 15 + r * 1.3) * 1.4;
        const profile = Math.sin(t * Math.PI); // peaks in middle rings
        const height = r === 0 ? -0.5 : Math.max(0, (6.5 + n1 + n2) * profile + t * 4.5);

        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        positions.push(x, height - 0.6, z);

        const snowFactor = THREE.MathUtils.clamp((height - 3.0) / 7.0, 0.15, 1.0);
        const c = rockColor.clone().lerp(snowColor, snowFactor);
        colors.push(c.r, c.g, c.b);
      }
    }

    const row = segments + 1;
    for (let r = 0; r < rings; r++) {
      for (let s = 0; s < segments; s++) {
        const a = r * row + s;
        const b = a + 1;
        const c = (r + 1) * row + s;
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }

    ringGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    ringGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    ringGeo.setIndex(indices);
    ringGeo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.05,
      flatShading: true
    });

    const mountains = new THREE.Mesh(ringGeo, mat);
    mountains.receiveShadow = true;
    this.scene.add(mountains);
  }

  _createGround() {
    const geo = new THREE.CircleGeometry(65, 96, 0, Math.PI * 2);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const dist = Math.hypot(x, z);
      // Flat central plaza (r < 9), gentle snowy hills further out
      if (dist > 8.5) {
        const hill = Math.sin(x * 0.12) * Math.cos(z * 0.12) * 0.85 + Math.sin(dist * 0.18) * 0.35;
        const blend = THREE.MathUtils.clamp((dist - 8.5) / 14, 0, 1);
        pos.setY(i, hill * blend);
      }
    }
    geo.computeVertexNormals();

    this._groundMat = new THREE.MeshStandardMaterial({
      color: 0xdce8fa,
      roughness: 0.82,
      metalness: 0.06
    });

    const ground = new THREE.Mesh(geo, this._groundMat);
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Subtle stone & snow festive plaza ring beneath the tree
    const ringGeo = new THREE.RingGeometry(4.4, 4.9, 48);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x5c6d89,
      roughness: 0.9
    });
    const plazaRing = new THREE.Mesh(ringGeo, ringMat);
    plazaRing.position.y = 0.015;
    plazaRing.receiveShadow = true;
    this.scene.add(plazaRing);
  }

  _createOuterTrees() {
    const pineGroup = new THREE.Group();
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b2f1c, roughness: 0.95 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x103827, roughness: 0.88 });
    const capMat = new THREE.MeshStandardMaterial({ color: 0xe6f1ff, roughness: 0.85 });
    this._snowRimMats.push(capMat);

    for (let i = 0; i < 42; i++) {
      const angle = (i / 42) * Math.PI * 2 + (Math.random() - 0.5) * 0.12;
      const dist = 16 + Math.random() * 19;
      // Leave clear paths in front of cottages & front camera corridor
      if (Math.abs(angle - Math.PI / 2) < 0.35 && dist < 24) continue;

      const tree = new THREE.Group();
      const s = 0.65 + Math.random() * 0.75;
      tree.position.set(Math.cos(angle) * dist, 0, Math.sin(angle) * dist);
      tree.scale.setScalar(s);

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.0, 6), trunkMat);
      trunk.position.y = 0.5;
      trunk.castShadow = true;
      tree.add(trunk);

      for (let tier = 0; tier < 3; tier++) {
        const rad = 1.15 - tier * 0.28;
        const h = 1.5 - tier * 0.22;
        const cone = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 8), leafMat);
        cone.position.y = 1.3 + tier * 0.9;
        cone.castShadow = true;
        cone.receiveShadow = true;
        tree.add(cone);

        // Snow cap on each tier
        const snowCone = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.76, h * 0.42, 8), capMat);
        snowCone.position.y = cone.position.y + h * 0.31;
        tree.add(snowCone);
      }

      pineGroup.add(tree);
    }

    this.scene.add(pineGroup);
  }

  _createCottages() {
    const cottageSpecs = [
      { x: -13.5, z: -10.5, rotY: 0.65, scale: 1.05 },
      { x: 14.2, z: -9.5, rotY: -0.7, scale: 1.0 },
      { x: -16.8, z: 5.5, rotY: 1.25, scale: 0.92 },
      { x: 16.5, z: 6.2, rotY: -1.3, scale: 0.95 }
    ];

    const wallMat = new THREE.MeshStandardMaterial({ color: 0x5c3b28, roughness: 0.9 });
    const timberMat = new THREE.MeshStandardMaterial({ color: 0x382214, roughness: 0.9 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xe6f0ff, roughness: 0.78 });
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x576175, roughness: 0.95 });
    const windowGlowMat = new THREE.MeshStandardMaterial({
      color: 0xffd27d,
      emissive: 0xff9a2e,
      emissiveIntensity: 2.1,
      roughness: 0.3
    });
    const smokeMat = new THREE.MeshStandardMaterial({
      color: 0xdbe6f7,
      transparent: true,
      opacity: 0.42,
      roughness: 1
    });

    this._snowRimMats.push(roofMat);

    cottageSpecs.forEach((spec, idx) => {
      const cottage = new THREE.Group();
      cottage.position.set(spec.x, 0, spec.z);
      cottage.rotation.y = spec.rotY;
      cottage.scale.setScalar(spec.scale);

      // Base body
      const body = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.2, 2.8), wallMat);
      body.position.y = 1.1;
      body.castShadow = true;
      body.receiveShadow = true;
      cottage.add(body);

      // Stone foundation plinth
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.36, 2.95), stoneMat);
      plinth.position.y = 0.18;
      plinth.receiveShadow = true;
      cottage.add(plinth);

      // Pitched snow-covered roof
      const roof = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.9, 4), roofMat);
      roof.position.y = 3.1;
      roof.rotation.y = Math.PI / 4;
      roof.scale.set(1.12, 1, 0.95);
      roof.castShadow = true;
      cottage.add(roof);

      // Chimney
      const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.35, 0.45), stoneMat);
      chimney.position.set(0.95, 3.35, -0.55);
      chimney.castShadow = true;
      cottage.add(chimney);

      // Smoke puffs
      for (let p = 0; p < 5; p++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.18 + p * 0.04, 8, 8), smokeMat.clone());
        puff.position.set(0.95, 4.15 + p * 0.45, -0.55);
        cottage.add(puff);
        this._smokePuffs.push({
          mesh: puff,
          baseX: 0.95,
          baseZ: -0.55,
          phase: p * 0.2 + idx * 0.35
        });
      }

      // Door & Porch Lantern
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.25, 0.1), timberMat);
      door.position.set(0, 0.72, 1.41);
      cottage.add(door);

      // Glowing front & side windows
      const winPositions = [
        [-0.95, 1.25, 1.42, 0],
        [0.95, 1.25, 1.42, 0],
        [1.72, 1.25, 0, Math.PI / 2],
        [-1.72, 1.25, 0, Math.PI / 2]
      ];

      winPositions.forEach(([wx, wy, wz, ry]) => {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), windowGlowMat);
        win.position.set(wx, wy, wz);
        win.rotation.y = ry;
        cottage.add(win);

        // Window crossbars
        const barH = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.06, 0.06), timberMat);
        barH.position.set(wx, wy, wz);
        barH.rotation.y = ry;
        cottage.add(barH);
      });

      // Soft warm glow sprite & point light in front of cottage
      const light = new THREE.PointLight(0xffa43d, 1.6, 11, 1.8);
      light.position.set(0, 1.6, 2.2);
      cottage.add(light);
      this._cottageLights.push(light);

      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: getGlowTexture('rgba(255,215,130,0.8)', 'rgba(255,145,50,0.22)'),
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        })
      );
      halo.position.set(0, 1.3, 1.8);
      halo.scale.set(3.2, 2.4, 1);
      cottage.add(halo);

      this.scene.add(cottage);
    });
  }

  _createAmbientMagicDust() {
    const count = 160;
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = 1.5 + Math.random() * 14;
      positions[i * 3] = Math.cos(angle) * r;
      positions[i * 3 + 1] = 0.4 + Math.random() * 9.5;
      positions[i * 3 + 2] = Math.sin(angle) * r;
      speeds[i] = 0.3 + Math.random() * 0.9;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.24,
      map: getGlowTexture('rgba(255,245,195,1)', 'rgba(255,205,95,0.45)'),
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    this._magicDust = new THREE.Points(geo, mat);
    this._magicDust.userData.speeds = speeds;
    this.scene.add(this._magicDust);
  }

  setLightingDim(factor) {
    this.targetDimFactor = THREE.MathUtils.clamp(factor, 0.12, 1.25);
  }

  setLightingMood(mood) {
    this.lightingMood = mood;
    if (mood === 'warm') {
      this.moonLight.color.setHex(0xffdfb0);
      this.warmFill.intensity = 1.8;
      this.hemiLight.color.setHex(0xffc994);
      this.renderer.toneMappingExposure = 1.15;
    } else if (mood === 'moonlight') {
      this.moonLight.color.setHex(0xa8ccff);
      this.warmFill.intensity = 0.45;
      this.hemiLight.color.setHex(0x6d9bff);
      this.renderer.toneMappingExposure = 1.04;
    } else if (mood === 'festive') {
      this.moonLight.color.setHex(0xd6e6ff);
      this.warmFill.intensity = 1.5;
      this.hemiLight.color.setHex(0x8bb0ff);
      this.renderer.toneMappingExposure = 1.22;
    } else {
      // cinematic default
      this.moonLight.color.setHex(0xbcd6ff);
      this.warmFill.intensity = 0.9;
      this.hemiLight.color.setHex(0x6d9bff);
      this.renderer.toneMappingExposure = 1.08;
    }
  }

  setSnowAccumulation(level01) {
    this.snowAccumulation = THREE.MathUtils.clamp(level01, 0, 1);
    if (this._groundMat) {
      const base = new THREE.Color(0x9cb2d1);
      const deep = new THREE.Color(0xebf4ff);
      this._groundMat.color.copy(base).lerp(deep, this.snowAccumulation);
      this._groundMat.roughness = 0.9 - this.snowAccumulation * 0.16;
    }
    this._snowRimMats.forEach((m) => {
      m.color.setHex(0xc8d8f0).lerp(new THREE.Color(0xffffff), this.snowAccumulation);
    });
  }

  setCameraPreset(preset) {
    const map = {
      hero: { pos: [0, 5.8, 17.8], target: [0, 4.1, 0] },
      low: { pos: [3.2, 2.1, 12.6], target: [0, 5.0, 0] },
      cottage: { pos: [-11.5, 4.5, 13.5], target: [0, 4.0, -1.0] },
      aerial: { pos: [0, 14.5, 19.5], target: [0, 3.2, 0] },
      ornaments: { pos: [2.5, 3.2, 7.6], target: [0, 2.8, 0] },
      gifts: { pos: [0.8, 2.1, 7.8], target: [0, 0.85, 0.6] }
    };
    const cfg = map[preset] || map.hero;
    this.camera.position.set(...cfg.pos);
    this.controls.target.set(...cfg.target);
    this.controls.update();
  }

  zoomBy(delta) {
    const dir = new THREE.Vector3().subVectors(this.camera.position, this.controls.target);
    const len = dir.length();
    const nextLen = THREE.MathUtils.clamp(len + delta, this.controls.minDistance, this.controls.maxDistance);
    dir.setLength(nextLen);
    this.camera.position.copy(this.controls.target).add(dir);
    this.controls.update();
  }

  setQuality(mode) {
    if (mode === 'low') {
      this.renderer.setPixelRatio(1);
      this.renderer.shadowMap.enabled = false;
    } else if (mode === 'medium') {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.35));
      this.renderer.shadowMap.enabled = true;
    } else {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      this.renderer.shadowMap.enabled = true;
    }
  }

  update(dt, elapsed) {
    this.dimFactor = THREE.MathUtils.lerp(this.dimFactor, this.targetDimFactor, Math.min(1, dt * 3.5));

    this._starUniforms.uTime.value = elapsed;
    this._starUniforms.uDim.value = this.dimFactor;
    this.skyMat.uniforms.uDim.value = this.dimFactor;

    this.hemiLight.intensity = 0.72 * this.dimFactor;
    this.moonLight.intensity = 1.35 * this.dimFactor;
    this.warmFill.intensity = (this.lightingMood === 'warm' ? 1.8 : 0.9) * Math.max(0.25, this.dimFactor);
    if (this.moonHalo) {
      this.moonHalo.material.opacity = 0.65 * this.dimFactor;
    }

    // Subtle warm flicker in cottage windows
    this._cottageLights.forEach((l, i) => {
      l.intensity = (1.45 + Math.sin(elapsed * 5.2 + i * 1.7) * 0.16) * Math.max(0.45, this.dimFactor);
    });

    // Animate chimney smoke puffs
    this._smokePuffs.forEach((p) => {
      const cycle = ((elapsed * 0.28 + p.phase) % 1);
      p.mesh.position.y = 4.05 + cycle * 2.6;
      p.mesh.position.x = p.baseX + Math.sin(elapsed * 1.4 + p.phase * 6) * 0.18 + cycle * 0.35;
      p.mesh.position.z = p.baseZ + Math.cos(elapsed * 1.1 + p.phase * 4) * 0.12;
      const s = 0.75 + cycle * 1.3;
      p.mesh.scale.setScalar(s);
      p.mesh.material.opacity = Math.sin(cycle * Math.PI) * 0.4;
    });

    // Drift ambient magic stardust
    if (this._magicDust) {
      const pos = this._magicDust.geometry.attributes.position;
      const speeds = this._magicDust.userData.speeds;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i) + dt * 0.22 * speeds[i];
        const x = pos.getX(i) + Math.sin(elapsed * 0.7 + i) * dt * 0.15;
        if (y > 10.2) y = 0.4;
        pos.setY(i, y);
        pos.setX(i, x);
      }
      pos.needsUpdate = true;
    }

    this.controls.update();
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  handleResize() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }
}
