import * as THREE from 'three';
import { getGlowTexture, getStarburstTexture } from './textures.js';

export const CHRISTMAS_MESSAGES = [
  'May your Christmas sparkle with happiness!',
  'Wishing you joy, peace, and success!',
  'May all your Christmas wishes come true!',
  'A little Christmas magic just for you!',
  'Have a wonderful holiday season!',
  'Warmest wishes to you and your loved ones this Christmas!',
  'May your days be merry, bright, and full of laughter!',
  'Cheers to a joyful festive season and a prosperous New Year!',
  'Sending you warmth, gratitude, and holiday cheer!',
  'May the spirit of Christmas fill your home with love!',
  'Thank you for being a valued part of Central Industries PLC!',
  'May every moment of this season shine with wonder!',
  'Wishing you restful holidays and bright adventures ahead!',
  'Peace, hope, and endless smiles to you this Christmas!',
  'May the magic of winter bring cozy memories to treasure!',
  'Here is to a sparkling holiday and an inspiring year ahead!',
  'May kindness, joy, and good health surround you always!',
  'Unwrap happiness, share laughter, and celebrate the season!',
  'May your home glow with warmth and festive cheer!',
  'Wishing you magical moments under the Christmas starlight!',
  'May your heart be light and your New Year full of promise!',
  'Festive blessings and heartfelt thanks from all of us!',
  'May every dream find wings in the coming New Year!',
  'Have a cozy, joyful, and unforgettable Christmas!'
];

const GIFT_SPECS = [
  { angle: 0.3, dist: 2.55, w: 0.72, h: 0.56, d: 0.72, box: 0xc91e34, ribbon: 0xffd257 },
  { angle: 1.05, dist: 2.75, w: 0.62, h: 0.72, d: 0.62, box: 0x1a7f4e, ribbon: 0xffdf78 },
  { angle: 1.85, dist: 2.45, w: 0.85, h: 0.48, d: 0.65, box: 0x245ec9, ribbon: 0xe6f4ff },
  { angle: 2.55, dist: 2.85, w: 0.66, h: 0.52, d: 0.66, box: 0xd99626, ribbon: 0xb8162a },
  { angle: 3.3, dist: 2.6, w: 0.76, h: 0.62, d: 0.7, box: 0x8d2b8a, ribbon: 0xffd875 },
  { angle: 4.05, dist: 2.78, w: 0.58, h: 0.48, d: 0.58, box: 0xe84862, ribbon: 0xffffff },
  { angle: 4.8, dist: 2.5, w: 0.82, h: 0.55, d: 0.74, box: 0x168077, ribbon: 0xffcf56 },
  { angle: 5.55, dist: 2.72, w: 0.64, h: 0.64, d: 0.64, box: 0xb51b2d, ribbon: 0x9be8ff },
  { angle: 0.68, dist: 3.28, w: 0.54, h: 0.44, d: 0.54, box: 0x3866d6, ribbon: 0xffd257 }
];

export class PresentsManager {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.gifts = [];
    this.clickableMeshes = [];
    this.openedMessagesCount = 0;
    this._messageOrder = this._shuffledIndices();
    this._msgCursor = 0;
    this._celebrating = false;

    this._burstPoints = null;
    this._burstData = [];

    this._buildGifts();
    this._buildSparklePool();
  }

  _shuffledIndices() {
    const arr = CHRISTMAS_MESSAGES.map((_, i) => i);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  _nextMessage() {
    const idx = this._messageOrder[this._msgCursor];
    this._msgCursor = (this._msgCursor + 1) % this._messageOrder.length;
    if (this._msgCursor === 0) this._messageOrder = this._shuffledIndices();
    return CHRISTMAS_MESSAGES[idx];
  }

  _buildGifts() {
    GIFT_SPECS.forEach((spec, idx) => {
      const root = new THREE.Group();
      const x = Math.cos(spec.angle) * spec.dist;
      const z = Math.sin(spec.angle) * spec.dist;
      root.position.set(x, 0, z);
      root.rotation.y = spec.angle + 0.5;

      const boxMat = new THREE.MeshStandardMaterial({
        color: spec.box,
        roughness: 0.42,
        metalness: 0.12
      });
      const ribbonMat = new THREE.MeshStandardMaterial({
        color: spec.ribbon,
        roughness: 0.25,
        metalness: 0.65,
        emissive: spec.ribbon,
        emissiveIntensity: 0.08
      });

      // Lower box body
      const bodyH = spec.h * 0.78;
      const body = new THREE.Mesh(new THREE.BoxGeometry(spec.w, bodyH, spec.d), boxMat);
      body.position.y = bodyH / 2;
      body.castShadow = true;
      body.receiveShadow = true;
      body.userData.giftIndex = idx;
      root.add(body);
      this.clickableMeshes.push(body);

      // Vertical ribbon bands on body
      const rBand1 = new THREE.Mesh(
        new THREE.BoxGeometry(spec.w * 0.16, bodyH + 0.01, spec.d + 0.025),
        ribbonMat
      );
      rBand1.position.y = bodyH / 2;
      rBand1.userData.giftIndex = idx;
      root.add(rBand1);

      const rBand2 = new THREE.Mesh(
        new THREE.BoxGeometry(spec.w + 0.025, bodyH + 0.01, spec.d * 0.16),
        ribbonMat
      );
      rBand2.position.y = bodyH / 2;
      rBand2.userData.giftIndex = idx;
      root.add(rBand2);

      // Animated Lid + Bow Pivot (hinged at back edge!)
      const lidPivot = new THREE.Group();
      lidPivot.position.set(0, bodyH, -spec.d / 2);

      const lidGroup = new THREE.Group();
      lidGroup.position.set(0, 0, spec.d / 2);

      const lidH = spec.h * 0.25;
      const lid = new THREE.Mesh(
        new THREE.BoxGeometry(spec.w + 0.06, lidH, spec.d + 0.06),
        boxMat
      );
      lid.position.y = lidH / 2;
      lid.castShadow = true;
      lid.userData.giftIndex = idx;
      lidGroup.add(lid);
      this.clickableMeshes.push(lid);

      // Lid ribbon cross
      const lr1 = new THREE.Mesh(
        new THREE.BoxGeometry(spec.w * 0.17, lidH + 0.02, spec.d + 0.08),
        ribbonMat
      );
      lr1.position.y = lidH / 2;
      lidGroup.add(lr1);
      const lr2 = new THREE.Mesh(
        new THREE.BoxGeometry(spec.w + 0.08, lidH + 0.02, spec.d * 0.17),
        ribbonMat
      );
      lr2.position.y = lidH / 2;
      lidGroup.add(lr2);

      // 3D Ribbon Bow Loops on top
      const bowGroup = new THREE.Group();
      bowGroup.position.y = lidH + 0.06;
      [-0.1, 0.1].forEach((bx, bi) => {
        const loop = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.032, 8, 16), ribbonMat);
        loop.position.x = bx;
        loop.rotation.y = bi === 0 ? 0.35 : -0.35;
        loop.rotation.x = 0.55;
        loop.userData.giftIndex = idx;
        bowGroup.add(loop);
        this.clickableMeshes.push(loop);
      });
      lidGroup.add(bowGroup);
      lidPivot.add(lidGroup);
      root.add(lidPivot);

      // Interior magical glow sprite & point light
      const glowSprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: getGlowTexture('rgba(255,250,210,1)', 'rgba(255,205,80,0.65)'),
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        })
      );
      glowSprite.position.y = bodyH + 0.28;
      glowSprite.scale.set(1.65, 1.65, 1);
      root.add(glowSprite);

      const innerLight = new THREE.PointLight(0xffd269, 0, 5, 1.8);
      innerLight.position.y = bodyH + 0.25;
      root.add(innerLight);

      this.group.add(root);
      this.gifts.push({
        index: idx,
        root,
        lidPivot,
        bowGroup,
        glowSprite,
        innerLight,
        boxMat,
        ribbonMat,
        baseX: x,
        baseZ: z,
        state: 'idle', // 'idle' | 'shaking' | 'open'
        animTime: 0,
        hovered: false
      });
    });
  }

  _buildSparklePool() {
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3 + 1] = -50;
      this._burstData.push({ active: false, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 1.2 });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.35,
      map: getStarburstTexture(),
      color: 0xffe485,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    this._burstPoints = new THREE.Points(geo, mat);
    this.scene.add(this._burstPoints);
  }

  _spawnSparklesAt(worldPos) {
    const pos = this._burstPoints.geometry.attributes.position;
    for (let i = 0; i < this._burstData.length; i++) {
      const d = this._burstData[i];
      pos.setXYZ(i, worldPos.x, worldPos.y + 0.45, worldPos.z);
      const a = Math.random() * Math.PI * 2;
      const spd = 1.0 + Math.random() * 2.4;
      d.vx = Math.cos(a) * spd;
      d.vy = 1.8 + Math.random() * 2.8;
      d.vz = Math.sin(a) * spd;
      d.life = 0;
      d.maxLife = 0.9 + Math.random() * 0.8;
      d.active = true;
    }
    pos.needsUpdate = true;
  }

  setHovered(giftIndex) {
    this.gifts.forEach((g) => {
      g.hovered = g.index === giftIndex;
    });
  }

  openGift(giftIndex, onOpenedCallback) {
    const g = this.gifts[giftIndex];
    if (!g) return null;

    g.state = 'shaking';
    g.animTime = 0;
    g.onOpenedCallback = onOpenedCallback;
    this.openedMessagesCount++;
    const message = this._nextMessage();
    g.pendingMessage = message;
    return message;
  }

  openRandomGift(onOpenedCallback) {
    const idx = Math.floor(Math.random() * this.gifts.length);
    return this.openGift(idx, onOpenedCallback);
  }

  closeAllGifts() {
    this.gifts.forEach((g) => {
      if (g.state === 'open') {
        g.state = 'idle';
        g.animTime = 0;
      }
    });
  }

  setCelebrationSparkle(active) {
    this._celebrating = Boolean(active);
  }

  update(dt, elapsed) {
    this.gifts.forEach((g, idx) => {
      if (g.state === 'shaking') {
        g.animTime += dt;
        const shake = Math.sin(g.animTime * 42) * 0.08 * (1 - g.animTime / 0.55);
        g.root.position.x = g.baseX + shake;
        g.root.rotation.z = shake * 1.4;
        if (g.animTime >= 0.52) {
          g.root.position.x = g.baseX;
          g.root.rotation.z = 0;
          g.state = 'open';
          g.animTime = 0;
          this._spawnSparklesAt(g.root.position);
          if (typeof g.onOpenedCallback === 'function') {
            g.onOpenedCallback(g.pendingMessage, this.openedMessagesCount);
          }
        }
      } else if (g.state === 'open') {
        g.animTime += dt;
        const openEase = Math.min(1, g.animTime * 3.2);
        // Hinge open backward & pop bow slightly
        g.lidPivot.rotation.x = THREE.MathUtils.lerp(0, -1.65, openEase);
        g.bowGroup.scale.setScalar(1 + openEase * 0.25);
        g.glowSprite.material.opacity = 0.85 * openEase;
        g.innerLight.intensity = 2.2 * openEase;
      } else {
        g.lidPivot.rotation.x = THREE.MathUtils.lerp(g.lidPivot.rotation.x, 0, Math.min(1, dt * 6));
        g.bowGroup.scale.setScalar(THREE.MathUtils.lerp(g.bowGroup.scale.x, 1, Math.min(1, dt * 6)));
        g.glowSprite.material.opacity = THREE.MathUtils.lerp(
          g.glowSprite.material.opacity,
          this._celebrating ? 0.55 : (g.hovered ? 0.38 : 0),
          Math.min(1, dt * 6)
        );
        g.innerLight.intensity = THREE.MathUtils.lerp(g.innerLight.intensity, 0, Math.min(1, dt * 6));
      }

      // Gentle celebration hop or hover scale
      const targetScale = g.hovered ? 1.07 : 1.0;
      g.root.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), Math.min(1, dt * 8));
      if (this._celebrating && g.state === 'idle') {
        g.root.position.y = Math.abs(Math.sin(elapsed * 4.5 + idx * 0.7)) * 0.16;
      } else {
        g.root.position.y = THREE.MathUtils.lerp(g.root.position.y, 0, Math.min(1, dt * 8));
      }
    });

    // Update burst sparkles
    const pos = this._burstPoints.geometry.attributes.position;
    let any = false;
    for (let i = 0; i < this._burstData.length; i++) {
      const d = this._burstData[i];
      if (!d.active) continue;
      any = true;
      d.life += dt;
      if (d.life >= d.maxLife) {
        d.active = false;
        pos.setY(i, -50);
        continue;
      }
      d.vy -= dt * 3.8;
      pos.setXYZ(
        i,
        pos.getX(i) + d.vx * dt,
        pos.getY(i) + d.vy * dt,
        pos.getZ(i) + d.vz * dt
      );
    }
    if (any) pos.needsUpdate = true;
  }
}
