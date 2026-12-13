import * as THREE from 'three';
import { getStarburstTexture } from './textures.js';

const STORAGE_KEY = 'central_industries_christmas_wishes_v1';

export class WishSystem {
  constructor(scene) {
    this.scene = scene;
    this.clickableMeshes = [];
    this.launchedStars = [];
    this.skyStarsGroup = new THREE.Group();
    this.scene.add(this.skyStarsGroup);

    this._buildWishStarPedestal();
    this.wishes = this._loadWishes();
    this._renderSavedSkyStars();
  }

  _loadWishes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  _saveWishes() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.wishes));
    } catch {
      // Ignore storage quota / private mode failures gracefully
    }
  }

  _buildWishStarPedestal() {
    this.pedestalGroup = new THREE.Group();
    this.pedestalGroup.position.set(4.7, 0, 2.8);

    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.45, 0.85, 10),
      new THREE.MeshStandardMaterial({ color: 0x3b4b6b, roughness: 0.8 })
    );
    base.position.y = 0.42;
    base.castShadow = true;
    base.userData.isWishStar = true;
    this.pedestalGroup.add(base);
    this.clickableMeshes.push(base);

    const starMat = new THREE.MeshStandardMaterial({
      color: 0xffe485,
      emissive: 0xffb830,
      emissiveIntensity: 1.9,
      roughness: 0.2,
      metalness: 0.8
    });
    this.floatingStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), starMat);
    this.floatingStar.position.y = 1.45;
    this.floatingStar.userData.isWishStar = true;
    this.pedestalGroup.add(this.floatingStar);
    this.clickableMeshes.push(this.floatingStar);

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: getStarburstTexture(),
        color: 0xffe38f,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    halo.scale.set(1.85, 1.85, 1);
    this.floatingStar.add(halo);

    this.scene.add(this.pedestalGroup);
  }

  _createSkyStarSprite(x, y, z) {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: getStarburstTexture(),
        color: 0xffea9f,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    sprite.position.set(x, y, z);
    sprite.scale.set(1.2, 1.2, 1);
    sprite.userData.phase = Math.random() * Math.PI * 2;
    this.skyStarsGroup.add(sprite);
    return sprite;
  }

  _renderSavedSkyStars() {
    while (this.skyStarsGroup.children.length > 0) {
      this.skyStarsGroup.remove(this.skyStarsGroup.children[0]);
    }
    this.wishes.forEach((w) => {
      this._createSkyStarSprite(w.x, w.y, w.z);
    });
  }

  addWish(text) {
    const trimmed = String(text || '').trim();
    if (!trimmed) return null;

    const targetPos = {
      x: (Math.random() - 0.5) * 32,
      y: 16 + Math.random() * 11,
      z: -14 - Math.random() * 18
    };

    const entry = {
      text: trimmed,
      createdAt: new Date().toISOString(),
      ...targetPos
    };
    this.wishes.unshift(entry);
    if (this.wishes.length > 30) this.wishes.pop();
    this._saveWishes();

    // Launch glowing star from pedestal up to targetPos
    const sprite = this._createSkyStarSprite(
      this.pedestalGroup.position.x,
      1.6,
      this.pedestalGroup.position.z
    );
    this.launchedStars.push({
      sprite,
      start: sprite.position.clone(),
      target: new THREE.Vector3(targetPos.x, targetPos.y, targetPos.z),
      progress: 0
    });

    return entry;
  }

  clearWishes() {
    this.wishes = [];
    this._saveWishes();
    this._renderSavedSkyStars();
  }

  getWishes() {
    return this.wishes;
  }

  update(dt, elapsed) {
    if (this.floatingStar) {
      this.floatingStar.rotation.y = elapsed * 1.1;
      this.floatingStar.position.y = 1.45 + Math.sin(elapsed * 2.2) * 0.14;
    }

    for (let i = this.launchedStars.length - 1; i >= 0; i--) {
      const item = this.launchedStars[i];
      item.progress += dt * 0.45;
      const t = Math.min(1, item.progress);
      const ease = 1 - Math.pow(1 - t, 3);
      item.sprite.position.lerpVectors(item.start, item.target, ease);
      item.sprite.position.x += Math.sin(t * Math.PI * 3) * 0.6 * (1 - t);
      const scale = 1.6 - 0.4 * ease;
      item.sprite.scale.set(scale, scale, 1);
      if (t >= 1) {
        this.launchedStars.splice(i, 1);
      }
    }

    this.skyStarsGroup.children.forEach((star) => {
      const p = star.userData.phase || 0;
      star.material.opacity = 0.65 + 0.35 * Math.sin(elapsed * 2.4 + p);
    });
  }
}
