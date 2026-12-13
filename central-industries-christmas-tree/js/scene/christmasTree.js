import * as THREE from 'three';
import { getGlowTexture, getStarburstTexture } from './textures.js';

const LIGHT_PALETTES = {
  warmWhite: [0xfff0cc, 0xffe4a8, 0xfff8e6],
  golden: [0xffcc44, 0xffb319, 0xffe07d],
  redGreen: [0xff2e3d, 0x1ee66b, 0xffd56b],
  multicolor: [0xff334b, 0x26e870, 0x33a6ff, 0xffcf33, 0xd85bff],
  iceBlue: [0x7ce0ff, 0xb8f0ff, 0xe8fbff],
  rainbow: null // computed dynamically from hue
};

const DECOR_THEMES = {
  classic: {
    baubles: [0xc61d2e, 0xffc63d, 0x168049, 0xe03a4b],
    garland: 0xffd269,
    garlandEmissive: 0x6b4500
  },
  frost: {
    baubles: [0x9be2ff, 0xf2f8ff, 0x5ca4e6, 0xc9d9f0],
    garland: 0xdff4ff,
    garlandEmissive: 0x234c6e
  },
  candy: {
    baubles: [0xff3b5c, 0xffffff, 0x4de0b5, 0xff7eb6],
    garland: 0xff82a9,
    garlandEmissive: 0x5e132d
  },
  woodland: {
    baubles: [0xd98634, 0xf2ca6b, 0x9c4527, 0x457d4d],
    garland: 0xe3b15b,
    garlandEmissive: 0x4a2c05
  }
};

export class ChristmasTree {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.lightsOn = true;
    this.starOn = true;
    this.colorPalette = 'warmWhite';
    this.lightEffect = 'twinkle';
    this.decorTheme = 'classic';
    this.autoSpin = false;
    this.targetRotationY = 0;

    // Ceremony bottom-to-top reveal [0..1]
    this.ceremonyProgress = 1.0;
    this.ceremonyActive = false;
    this.starBoost = 0;

    this._bulbs = [];
    this._baubles = [];
    this._garlandMats = [];
    this._burstParticles = null;
    this._burstData = [];
    this._snowTips = [];

    this._buildStandAndSkirt();
    this._buildFoliage();
    this._buildGarlands();
    this._buildOrnaments();
    this._buildFairyLights();
    this._buildTopStar();
    this._buildTreeLights();
    this._buildSparkleBurstPool();

    this.setDecorationTheme(this.decorTheme);
  }

  _buildStandAndSkirt() {
    // Velvet tree skirt
    const skirtGeo = new THREE.ConeGeometry(2.35, 0.34, 36);
    const skirtMat = new THREE.MeshStandardMaterial({
      color: 0x8d1122,
      roughness: 0.78,
      metalness: 0.08
    });
    const skirt = new THREE.Mesh(skirtGeo, skirtMat);
    skirt.position.y = 0.17;
    skirt.receiveShadow = true;
    this.group.add(skirt);

    // Golden trim ring around skirt
    const trimGeo = new THREE.TorusGeometry(2.32, 0.055, 10, 48);
    trimGeo.rotateX(Math.PI / 2);
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0xffcf5c,
      roughness: 0.3,
      metalness: 0.85
    });
    const trim = new THREE.Mesh(trimGeo, trimMat);
    trim.position.y = 0.04;
    this.group.add(trim);

    // Wooden trunk
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.48, 1.8, 12),
      new THREE.MeshStandardMaterial({ color: 0x4e2e18, roughness: 0.94 })
    );
    trunk.position.y = 0.9;
    trunk.castShadow = true;
    this.group.add(trunk);
  }

  _buildFoliage() {
    const foliageMat = new THREE.MeshStandardMaterial({
      color: 0x0e472d,
      roughness: 0.86,
      metalness: 0.04,
      flatShading: true
    });
    const snowMat = new THREE.MeshStandardMaterial({
      color: 0xeaf3ff,
      roughness: 0.75,
      metalness: 0.05
    });
    this._snowTips.push(snowMat);

    const tiers = [
      { y: 1.95, r: 2.95, h: 2.15, segs: 14 },
      { y: 2.95, r: 2.55, h: 1.95, segs: 14 },
      { y: 3.9, r: 2.18, h: 1.8, segs: 13 },
      { y: 4.8, r: 1.8, h: 1.65, segs: 12 },
      { y: 5.65, r: 1.44, h: 1.5, segs: 11 },
      { y: 6.45, r: 1.1, h: 1.35, segs: 10 },
      { y: 7.2, r: 0.78, h: 1.15, segs: 9 },
      { y: 7.85, r: 0.46, h: 0.95, segs: 8 }
    ];

    tiers.forEach((t, idx) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, t.segs), foliageMat);
      cone.position.y = t.y;
      cone.rotation.y = idx * 0.45;
      cone.castShadow = true;
      cone.receiveShadow = true;
      this.group.add(cone);

      // Add organic bough tufts around each tier for rich silhouette
      const tuftCount = Math.max(5, Math.floor(t.segs * 0.65));
      for (let b = 0; b < tuftCount; b++) {
        const a = (b / tuftCount) * Math.PI * 2 + idx * 0.35;
        const tuftR = t.r * 0.34;
        const tuft = new THREE.Mesh(new THREE.ConeGeometry(tuftR, t.h * 0.56, 7), foliageMat);
        tuft.position.set(
          Math.cos(a) * t.r * 0.62,
          t.y - t.h * 0.24,
          Math.sin(a) * t.r * 0.62
        );
        tuft.rotation.z = -Math.cos(a) * 0.42;
        tuft.rotation.x = Math.sin(a) * 0.42;
        tuft.castShadow = true;
        this.group.add(tuft);

        // Subtle snow dusting on branch tips
        if (b % 2 === 0) {
          const dust = new THREE.Mesh(new THREE.ConeGeometry(tuftR * 0.68, t.h * 0.2, 6), snowMat);
          dust.position.copy(tuft.position);
          dust.position.y += t.h * 0.16;
          dust.rotation.copy(tuft.rotation);
          this.group.add(dust);
        }
      }
    });
  }

  _buildGarlands() {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffd269,
      emissive: 0x6b4500,
      emissiveIntensity: 0.35,
      roughness: 0.28,
      metalness: 0.85
    });
    this._garlandMats.push(mat);

    const points = [];
    const turns = 5.5;
    const steps = 110;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const angle = t * Math.PI * 2 * turns;
      const y = 1.25 + t * 6.75;
      const r = THREE.MathUtils.lerp(2.75, 0.38, t) + Math.sin(t * 24) * 0.05;
      points.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
    }
    const curve = new THREE.CatmullRomCurve3(points);
    const tubeGeo = new THREE.TubeGeometry(curve, 140, 0.045, 7, false);
    const garland = new THREE.Mesh(tubeGeo, mat);
    this.group.add(garland);
  }

  _buildOrnaments() {
    const sphereGeo = new THREE.SphereGeometry(0.145, 14, 14);
    const count = 64;

    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      const y = 1.35 + t * 6.45;
      const r = THREE.MathUtils.lerp(2.68, 0.42, t) * (0.9 + Math.random() * 0.14);
      const angle = i * 2.39996; // golden angle distribution

      const mat = new THREE.MeshStandardMaterial({
        color: 0xffc63d,
        roughness: 0.18,
        metalness: 0.85,
        emissive: 0x1a0d00,
        emissiveIntensity: 0.25
      });

      const bauble = new THREE.Mesh(sphereGeo, mat);
      bauble.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
      const scale = 0.8 + (1 - t) * 0.45;
      bauble.scale.setScalar(scale);
      bauble.castShadow = true;
      this.group.add(bauble);
      this._baubles.push({ mesh: bauble, mat, index: i });
    }
  }

  _buildFairyLights() {
    const bulbGeo = new THREE.SphereGeometry(0.068, 8, 8);
    const haloTex = getGlowTexture('rgba(255,255,255,1)', 'rgba(255,235,180,0.48)');
    const totalBulbs = 210;
    const turns = 11.5;

    for (let i = 0; i < totalBulbs; i++) {
      const t = i / (totalBulbs - 1); // 0 at bottom, 1 at top
      const y = 1.15 + t * 6.95;
      const baseR = THREE.MathUtils.lerp(2.86, 0.32, t);
      const r = baseR + (Math.sin(i * 1.7) * 0.08);
      const angle = t * Math.PI * 2 * turns;

      const mat = new THREE.MeshBasicMaterial({ color: 0xfff0cc });
      const bulb = new THREE.Mesh(bulbGeo, mat);
      bulb.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);

      const spriteMat = new THREE.SpriteMaterial({
        map: haloTex,
        color: 0xfff0cc,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const halo = new THREE.Sprite(spriteMat);
      halo.scale.set(0.58, 0.58, 1);
      bulb.add(halo);

      this.group.add(bulb);
      this._bulbs.push({
        bulb,
        mat,
        spriteMat,
        halo,
        heightRatio: t,
        phase: Math.random() * Math.PI * 2,
        index: i
      });
    }
  }

  _buildTopStar() {
    this.starGroup = new THREE.Group();
    this.starGroup.position.set(0, 8.62, 0);

    // Build extruded 5-pointed star shape
    const shape = new THREE.Shape();
    const outerR = 0.56;
    const innerR = 0.24;
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();

    const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: 2
    });
    extrudeGeo.center();

    this.starMat = new THREE.MeshStandardMaterial({
      color: 0xffdf70,
      emissive: 0xffb72b,
      emissiveIntensity: 2.2,
      roughness: 0.2,
      metalness: 0.85
    });

    this.starMesh = new THREE.Mesh(extrudeGeo, this.starMat);
    this.starGroup.add(this.starMesh);

    this.starHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: getStarburstTexture(),
        color: 0xffe48f,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    this.starHalo.scale.set(3.1, 3.1, 1);
    this.starGroup.add(this.starHalo);

    this.starPointLight = new THREE.PointLight(0xffcf59, 2.4, 16, 1.5);
    this.starGroup.add(this.starPointLight);

    this.group.add(this.starGroup);
  }

  _buildTreeLights() {
    // Dynamic warm/colored tree glow illuminating snow & presents beneath
    this.treeGlowLower = new THREE.PointLight(0xffcf70, 2.6, 15, 1.4);
    this.treeGlowLower.position.set(0, 2.4, 0);
    this.group.add(this.treeGlowLower);

    this.treeGlowUpper = new THREE.PointLight(0xffcf70, 1.8, 14, 1.5);
    this.treeGlowUpper.position.set(0, 5.6, 0);
    this.group.add(this.treeGlowUpper);
  }

  _buildSparkleBurstPool() {
    const count = 180;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3 + 1] = -50;
      colors[i * 3] = 1;
      colors[i * 3 + 1] = 0.86;
      colors[i * 3 + 2] = 0.45;
      this._burstData.push({
        active: false,
        vx: 0, vy: 0, vz: 0,
        life: 0, maxLife: 1
      });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.34,
      map: getStarburstTexture(),
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    this._burstParticles = new THREE.Points(geo, mat);
    this.scene.add(this._burstParticles);
  }

  triggerGoldenBurst(intensity = 1.0) {
    const pos = this._burstParticles.geometry.attributes.position;
    for (let i = 0; i < this._burstData.length; i++) {
      const d = this._burstData[i];
      const angle = Math.random() * Math.PI * 2;
      const h = 1.2 + Math.random() * 7.5;
      const r = 0.8 + Math.random() * 2.1;
      pos.setXYZ(i, Math.cos(angle) * r, h, Math.sin(angle) * r);
      const speed = (1.6 + Math.random() * 3.4) * intensity;
      d.vx = Math.cos(angle) * speed;
      d.vy = (0.8 + Math.random() * 2.8) * intensity;
      d.vz = Math.sin(angle) * speed;
      d.life = 0;
      d.maxLife = 1.2 + Math.random() * 1.1;
      d.active = true;
    }
    pos.needsUpdate = true;
  }

  setLightsOn(on) {
    this.lightsOn = Boolean(on);
  }

  setStarOn(on) {
    this.starOn = Boolean(on);
  }

  setColorPalette(palette) {
    if (palette === 'rainbow' || LIGHT_PALETTES[palette]) {
      this.colorPalette = palette;
    }
  }

  setLightEffect(effect) {
    this.lightEffect = effect;
  }

  setDecorationTheme(theme) {
    const cfg = DECOR_THEMES[theme] || DECOR_THEMES.classic;
    this.decorTheme = theme;
    this._baubles.forEach((b, idx) => {
      b.mat.color.setHex(cfg.baubles[idx % cfg.baubles.length]);
    });
    this._garlandMats.forEach((m) => {
      m.color.setHex(cfg.garland);
      m.emissive.setHex(cfg.garlandEmissive);
    });
  }

  setRotationDeg(deg) {
    this.targetRotationY = THREE.MathUtils.degToRad(deg);
  }

  setAutoSpin(spin) {
    this.autoSpin = Boolean(spin);
  }

  setCeremonyProgress(progress01) {
    this.ceremonyProgress = THREE.MathUtils.clamp(progress01, 0, 1);
  }

  boostStar(amount = 1.8) {
    this.starBoost = amount;
  }

  update(dt, elapsed, musicEnergy = 0) {
    if (this.autoSpin) {
      this.targetRotationY += dt * 0.42;
    }
    this.group.rotation.y = THREE.MathUtils.lerp(this.group.rotation.y, this.targetRotationY, Math.min(1, dt * 6));

    // Top star animation
    this.starBoost = Math.max(0, this.starBoost - dt * 0.7);
    if (this.starOn) {
      const pulse = 1 + Math.sin(elapsed * 3.1) * 0.1 + this.starBoost * 0.35;
      this.starMesh.rotation.y = elapsed * 0.65;
      this.starMat.emissiveIntensity = 2.0 + this.starBoost * 2.2 + Math.sin(elapsed * 3.1) * 0.35;
      this.starHalo.visible = true;
      this.starHalo.scale.setScalar(3.0 * pulse);
      this.starHalo.material.opacity = Math.min(1, 0.85 + this.starBoost * 0.25);
      this.starPointLight.intensity = 2.4 + this.starBoost * 2.5;
    } else {
      this.starMat.emissiveIntensity = 0.08;
      this.starHalo.visible = false;
      this.starPointLight.intensity = 0;
    }

    // Fairy light bulbs update
    const tempColor = new THREE.Color();
    const avgColor = new THREE.Color(0, 0, 0);
    let activeCount = 0;

    for (let i = 0; i < this._bulbs.length; i++) {
      const b = this._bulbs[i];
      const revealed = b.heightRatio <= this.ceremonyProgress + 0.001;
      if (!this.lightsOn || !revealed) {
        b.mat.color.setHex(0x1f2633);
        b.halo.visible = false;
        continue;
      }

      // Compute color
      if (this.colorPalette === 'rainbow') {
        const hue = (b.heightRatio * 1.15 + elapsed * 0.08) % 1;
        tempColor.setHSL(hue, 0.92, 0.58);
      } else {
        const pal = LIGHT_PALETTES[this.colorPalette];
        tempColor.setHex(pal[b.index % pal.length]);
      }

      // Compute brightness from effect
      let intensity = 1.0;
      if (this.lightEffect === 'slowBlink') {
        intensity = 0.25 + 0.75 * (Math.sin(elapsed * 2.1 + (b.index % 2) * Math.PI) * 0.5 + 0.5);
      } else if (this.lightEffect === 'fastBlink') {
        intensity = ((Math.floor(elapsed * 6.5) + b.index) % 2 === 0) ? 1.0 : 0.16;
      } else if (this.lightEffect === 'twinkle') {
        intensity = 0.32 + 0.68 * (Math.sin(elapsed * 4.4 + b.phase) * 0.5 + 0.5);
      } else if (this.lightEffect === 'colorCycle') {
        const hue = (b.heightRatio * 0.9 - elapsed * 0.28 + 10) % 1;
        tempColor.setHSL(hue, 0.95, 0.58);
        intensity = 0.8 + 0.2 * Math.sin(elapsed * 3.0 + b.phase);
      } else if (this.lightEffect === 'musicSync') {
        const beat = musicEnergy > 0.01 ? musicEnergy : (Math.sin(elapsed * 7.5) * 0.3 + 0.35);
        const bandMatch = ((b.index % 3) === 0) ? beat * 1.3 : beat * 0.95;
        intensity = THREE.MathUtils.clamp(0.2 + bandMatch * 1.15, 0.18, 1.35);
      }

      b.mat.color.copy(tempColor).multiplyScalar(Math.max(0.25, intensity));
      b.halo.visible = intensity > 0.22;
      b.spriteMat.color.copy(tempColor);
      b.spriteMat.opacity = THREE.MathUtils.clamp(intensity * 0.85, 0, 1);
      const s = 0.44 + intensity * 0.28;
      b.halo.scale.set(s, s, 1);

      avgColor.add(tempColor);
      activeCount++;
    }

    if (activeCount > 0) {
      avgColor.multiplyScalar(1 / activeCount);
      this.treeGlowLower.color.copy(avgColor);
      this.treeGlowUpper.color.copy(avgColor);
      const power = (activeCount / this._bulbs.length) * (this.lightEffect === 'musicSync' ? (1.6 + musicEnergy * 2.8) : 2.5);
      this.treeGlowLower.intensity = power;
      this.treeGlowUpper.intensity = power * 0.72;
    } else {
      this.treeGlowLower.intensity = 0;
      this.treeGlowUpper.intensity = 0;
    }

    // Update ceremony sparkle bursts
    const burstPos = this._burstParticles.geometry.attributes.position;
    let anyBurst = false;
    for (let i = 0; i < this._burstData.length; i++) {
      const d = this._burstData[i];
      if (!d.active) continue;
      anyBurst = true;
      d.life += dt;
      if (d.life >= d.maxLife) {
        d.active = false;
        burstPos.setY(i, -50);
        continue;
      }
      d.vy -= dt * 2.2;
      const x = burstPos.getX(i) + d.vx * dt;
      const y = burstPos.getY(i) + d.vy * dt;
      const z = burstPos.getZ(i) + d.vz * dt;
      burstPos.setXYZ(i, x, y, z);
    }
    if (anyBurst) burstPos.needsUpdate = true;
  }
}
