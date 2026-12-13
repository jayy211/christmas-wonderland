import * as THREE from 'three';
import { getSnowflakeTexture, getStarburstTexture } from './textures.js';

const INTENSITY_COUNTS = {
  light: 650,
  medium: 1650,
  heavy: 3200
};

export class SnowfallSystem {
  constructor(scene) {
    this.scene = scene;
    this.enabled = true;
    this.level = 'medium';
    this.windMode = 'calm';
    this.sparklesEnabled = true;

    this.maxFlakes = 3200;
    this.activeCount = INTENSITY_COUNTS.medium;

    this.maxSparkles = 380;

    this._buildSnowLayer();
    this._buildSparkleLayer();
  }

  _buildSnowLayer() {
    const positions = new Float32Array(this.maxFlakes * 3);
    this._flakeData = [];

    for (let i = 0; i < this.maxFlakes; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 56;
      positions[i * 3 + 1] = Math.random() * 28;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 56;
      this._flakeData.push({
        fallSpeed: 1.4 + Math.random() * 2.2,
        driftPhase: Math.random() * Math.PI * 2,
        driftFreq: 0.6 + Math.random() * 1.1
      });
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setDrawRange(0, this.activeCount);

    const mat = new THREE.PointsMaterial({
      size: 0.34,
      map: getSnowflakeTexture(),
      color: 0xeef6ff,
      transparent: true,
      opacity: 0.86,
      depthWrite: false
    });

    this.snowPoints = new THREE.Points(geo, mat);
    this.scene.add(this.snowPoints);
  }

  _buildSparkleLayer() {
    const positions = new Float32Array(this.maxSparkles * 3);
    this._sparkleData = [];

    for (let i = 0; i < this.maxSparkles; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 42;
      positions[i * 3 + 1] = Math.random() * 24;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 42;
      this._sparkleData.push({
        fallSpeed: 0.9 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2
      });
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.32,
      map: getStarburstTexture(),
      color: 0xffebb3,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    this.sparklePoints = new THREE.Points(geo, mat);
    this.scene.add(this.sparklePoints);
  }

  setEnabled(on) {
    this.enabled = Boolean(on);
    this.snowPoints.visible = this.enabled;
    this.sparklePoints.visible = this.enabled && this.sparklesEnabled;
  }

  setLevel(level) {
    if (!INTENSITY_COUNTS[level]) return;
    this.level = level;
    this.activeCount = INTENSITY_COUNTS[level];
    this.snowPoints.geometry.setDrawRange(0, this.activeCount);
  }

  setWind(mode) {
    this.windMode = mode;
  }

  setSparkles(on) {
    this.sparklesEnabled = Boolean(on);
    this.sparklePoints.visible = this.enabled && this.sparklesEnabled;
  }

  update(dt, elapsed) {
    if (!this.enabled) return;

    let windX = 0;
    let windZ = 0;
    if (this.windMode === 'east') {
      windX = 3.2;
      windZ = 0.4;
    } else if (this.windMode === 'west') {
      windX = -3.2;
      windZ = -0.3;
    } else if (this.windMode === 'swirl') {
      windX = Math.sin(elapsed * 0.8) * 3.8;
      windZ = Math.cos(elapsed * 0.65) * 2.6;
    }

    const pos = this.snowPoints.geometry.attributes.position;
    const speedBoost = this.level === 'heavy' ? 1.25 : 1.0;

    for (let i = 0; i < this.activeCount; i++) {
      const d = this._flakeData[i];
      let x = pos.getX(i) + (windX + Math.sin(elapsed * d.driftFreq + d.driftPhase) * 0.45) * dt;
      let y = pos.getY(i) - d.fallSpeed * speedBoost * dt;
      let z = pos.getZ(i) + (windZ + Math.cos(elapsed * d.driftFreq + d.driftPhase) * 0.35) * dt;

      if (y < 0) y = 26 + Math.random() * 2;
      if (x > 28) x -= 56;
      else if (x < -28) x += 56;
      if (z > 28) z -= 56;
      else if (z < -28) z += 56;

      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;

    if (this.sparklesEnabled) {
      const sPos = this.sparklePoints.geometry.attributes.position;
      this.sparklePoints.material.opacity = 0.55 + Math.sin(elapsed * 4.5) * 0.3;
      for (let i = 0; i < this.maxSparkles; i++) {
        const d = this._sparkleData[i];
        let x = sPos.getX(i) + (windX * 0.7 + Math.sin(elapsed * 1.4 + d.phase) * 0.5) * dt;
        let y = sPos.getY(i) - d.fallSpeed * dt;
        let z = sPos.getZ(i) + windZ * 0.7 * dt;
        if (y < 0.1) y = 24;
        if (x > 21) x -= 42;
        else if (x < -21) x += 42;
        if (z > 21) z -= 42;
        else if (z < -21) z += 42;
        sPos.setXYZ(i, x, y, z);
      }
      sPos.needsUpdate = true;
    }
  }
}
