import * as THREE from 'three';
import { getGlowTexture } from './textures.js';

const FW_COLORS = [
  0xff4455, 0xffd252, 0x3be898, 0x4cc4ff, 0xe06bff, 0xff8a3d, 0xffffff
];

export class FireworksSystem {
  constructor(scene, onBurstCallback) {
    this.scene = scene;
    this.onBurst = onBurstCallback;
    this.autoMode = false;
    this._autoTimer = 1.5;

    this._rockets = [];
    this._bursts = [];
    this._glowTex = getGlowTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0.45)');
  }

  launchRocket(xOffset = null) {
    const x = xOffset !== null ? xOffset : (Math.random() - 0.5) * 20;
    const z = -12 - Math.random() * 14; // behind the Christmas tree
    const targetY = 12 + Math.random() * 7;
    const color = FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)];

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([x, 0.5, z], 3));
    const mat = new THREE.PointsMaterial({
      size: 0.55,
      map: this._glowTex,
      color,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    const point = new THREE.Points(geo, mat);
    this.scene.add(point);

    this._rockets.push({
      point,
      x,
      y: 0.5,
      z,
      vy: 15 + Math.random() * 5,
      targetY,
      color
    });
  }

  launchBurst() {
    this.launchRocket(-5 + Math.random() * 10);
    setTimeout(() => this.launchRocket((Math.random() - 0.5) * 16), 240);
  }

  launchFinale() {
    const offsets = [-9, -4.5, 0, 4.5, 9];
    offsets.forEach((ox, idx) => {
      setTimeout(() => this.launchRocket(ox + (Math.random() - 0.5) * 2), idx * 210);
    });
  }

  setAutoMode(on) {
    this.autoMode = Boolean(on);
  }

  _explode(x, y, z, primaryColor) {
    const count = 95;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const velocities = [];

    const c1 = new THREE.Color(primaryColor);
    const c2 = new THREE.Color(FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)]);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 3.5 + Math.random() * 5.5;
      velocities.push({
        vx: Math.sin(phi) * Math.cos(theta) * speed,
        vy: Math.cos(phi) * speed,
        vz: Math.sin(phi) * Math.sin(theta) * speed
      });

      const chosen = i % 3 === 0 ? c2 : c1;
      colors[i * 3] = chosen.r;
      colors[i * 3 + 1] = chosen.g;
      colors[i * 3 + 2] = chosen.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.45,
      map: this._glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 1,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    const points = new THREE.Points(geo, mat);
    this.scene.add(points);

    // Brief sky flash light
    const flash = new THREE.PointLight(primaryColor, 5, 30, 1.5);
    flash.position.set(x, y, z);
    this.scene.add(flash);

    this._bursts.push({
      points,
      mat,
      flash,
      velocities,
      life: 0,
      maxLife: 1.75
    });

    if (typeof this.onBurst === 'function') {
      this.onBurst();
    }
  }

  update(dt) {
    if (this.autoMode) {
      this._autoTimer -= dt;
      if (this._autoTimer <= 0) {
        this._autoTimer = 1.4 + Math.random() * 1.4;
        this.launchRocket();
      }
    }

    for (let i = this._rockets.length - 1; i >= 0; i--) {
      const r = this._rockets[i];
      r.y += r.vy * dt;
      r.point.geometry.attributes.position.setXYZ(0, r.x, r.y, r.z);
      r.point.geometry.attributes.position.needsUpdate = true;

      if (r.y >= r.targetY) {
        this.scene.remove(r.point);
        r.point.geometry.dispose();
        r.point.material.dispose();
        this._explode(r.x, r.y, r.z, r.color);
        this._rockets.splice(i, 1);
      }
    }

    for (let i = this._bursts.length - 1; i >= 0; i--) {
      const b = this._bursts[i];
      b.life += dt;
      const t = b.life / b.maxLife;
      if (t >= 1) {
        this.scene.remove(b.points);
        this.scene.remove(b.flash);
        b.points.geometry.dispose();
        b.mat.dispose();
        this._bursts.splice(i, 1);
        continue;
      }

      const pos = b.points.geometry.attributes.position;
      for (let p = 0; p < b.velocities.length; p++) {
        const v = b.velocities[p];
        v.vy -= 4.2 * dt; // gravity
        v.vx *= 0.985;
        v.vz *= 0.985;
        pos.setXYZ(
          p,
          pos.getX(p) + v.vx * dt,
          pos.getY(p) + v.vy * dt,
          pos.getZ(p) + v.vz * dt
        );
      }
      pos.needsUpdate = true;
      b.mat.opacity = 1 - t * t;
      b.flash.intensity = Math.max(0, 5 * (1 - t * 3));
    }
  }
}
