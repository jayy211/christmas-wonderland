import * as THREE from 'three';
import { getGlowTexture, getStarburstTexture } from './textures.js';

export class SantaSleigh {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.isFlying = true;
    this.speedMultiplier = 1.0;
    this.flightMode = 'sky'; // 'sky' | 'treeOrbit' | 'callSanta'
    this.orbitAngle = 0;

    this._reindeerList = [];
    this._santaArm = null;
    this._waveBoost = 0;

    // Call Santa sequence state
    this._callTimer = 0;
    this._callActive = false;
    this._callCallbacks = {};
    this._callGreetingShown = false;

    // Golden trail particle pool
    this._trailPool = [];
    this._trailCursor = 0;
    this._trailPoints = null;

    // Falling gift drops
    this._giftDrops = [];
    this._dropCooldown = 5.5;

    // Call Santa star burst pool
    this._callStars = null;
    this._callStarData = [];

    this._buildSleighAndSanta();
    this._buildReindeerTeam();
    this._buildReins();
    this._buildTrailPool();
    this._buildCallStarPool();
  }

  _buildSleighAndSanta() {
    const sleigh = new THREE.Group();
    const redMat = new THREE.MeshStandardMaterial({ color: 0xb81427, roughness: 0.35, metalness: 0.25 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffce54, roughness: 0.25, metalness: 0.85 });
    const darkWood = new THREE.MeshStandardMaterial({ color: 0x4b2914, roughness: 0.8 });

    // Sleigh hull
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.55, 1.85), redMat);
    hull.position.set(0, 0.35, 0);
    sleigh.add(hull);

    // Curved back & front prow
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.5, 0.24), redMat);
    back.position.set(0, 0.72, -0.85);
    back.rotation.x = -0.25;
    sleigh.add(back);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.08, 1.92), goldMat);
    trim.position.set(0, 0.62, 0);
    sleigh.add(trim);

    // Golden runners
    [-0.5, 0.5].forEach((rx) => {
      const runner = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 2.3), goldMat);
      runner.position.set(rx, -0.05, 0.12);
      sleigh.add(runner);

      const curl = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.035, 8, 12, Math.PI), goldMat);
      curl.rotation.y = Math.PI / 2;
      curl.position.set(rx, 0.12, 1.25);
      sleigh.add(curl);

      [-0.55, 0.55].forEach((sz) => {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.06), goldMat);
        strut.position.set(rx, 0.05, sz);
        sleigh.add(strut);
      });
    });

    // Gift sack in back of sleigh
    const sack = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0x8f562b, roughness: 0.9 })
    );
    sack.scale.set(1.05, 1.15, 0.95);
    sack.position.set(-0.1, 0.78, -0.48);
    sleigh.add(sack);

    // Tiny protruding gift boxes in sack
    const miniColors = [0xff4a60, 0x35d07f, 0xffd252];
    miniColors.forEach((col, i) => {
      const g = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.22, 0.22),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 })
      );
      g.position.set(-0.2 + i * 0.2, 1.14, -0.45 + (i % 2) * 0.1);
      g.rotation.set(i * 0.3, i * 0.5, 0.2);
      sleigh.add(g);
    });

    // Warm glowing sleigh lantern
    const lantern = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffe69c })
    );
    lantern.position.set(0.56, 0.72, 0.85);
    sleigh.add(lantern);

    const lanternHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: getGlowTexture('rgba(255,245,200,1)', 'rgba(255,190,80,0.45)'),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    lanternHalo.scale.set(0.9, 0.9, 1);
    lantern.add(lanternHalo);

    // Santa Claus figure
    const santa = new THREE.Group();
    santa.position.set(0, 0.75, 0.25);

    const coatMat = new THREE.MeshStandardMaterial({ color: 0xd61e34, roughness: 0.5 });
    const furMat = new THREE.MeshStandardMaterial({ color: 0xf7f9fc, roughness: 0.85 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xffcfb3, roughness: 0.7 });

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.62, 12), coatMat);
    torso.position.y = 0.25;
    santa.add(torso);

    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.305, 0.305, 0.1, 12), darkWood);
    belt.position.y = 0.18;
    santa.add(belt);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 14), skinMat);
    head.position.y = 0.72;
    santa.add(head);

    const beard = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.28, 10), furMat);
    beard.rotation.x = Math.PI;
    beard.position.set(0, 0.57, 0.1);
    santa.add(beard);

    // Hat + brim + pom-pom
    const brim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.055, 8, 16), furMat);
    brim.rotation.x = Math.PI / 2;
    brim.position.y = 0.86;
    santa.add(brim);

    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.42, 12), coatMat);
    hat.position.set(0, 1.04, -0.05);
    hat.rotation.x = -0.25;
    santa.add(hat);

    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), furMat);
    pom.position.set(0, 1.22, -0.13);
    santa.add(pom);

    // Waving Right Arm
    const armPivot = new THREE.Group();
    armPivot.position.set(0.29, 0.44, 0.02);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.42, 8), coatMat);
    arm.position.y = 0.18;
    armPivot.add(arm);
    const mitten = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), furMat);
    mitten.position.y = 0.4;
    armPivot.add(mitten);
    santa.add(armPivot);
    this._santaArm = armPivot;

    // Left arm holding reins
    const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.38, 8), coatMat);
    leftArm.position.set(-0.28, 0.36, 0.16);
    leftArm.rotation.x = 0.9;
    santa.add(leftArm);

    sleigh.add(santa);
    this.sleighGroup = sleigh;
    this.group.add(sleigh);
  }

  _buildReindeerTeam() {
    const deerMat = new THREE.MeshStandardMaterial({ color: 0x8b5632, roughness: 0.78 });
    const bellyMat = new THREE.MeshStandardMaterial({ color: 0xc28f63, roughness: 0.85 });
    const antlerMat = new THREE.MeshStandardMaterial({ color: 0x4a2f1d, roughness: 0.85 });
    const harnessMat = new THREE.MeshStandardMaterial({ color: 0xd62438, roughness: 0.4 });

    // 4 reindeer in 2 pairs ahead of the sleigh (+Z is forward)
    const offsets = [
      { x: -0.58, z: 2.7, isRudolph: false, phase: 0 },
      { x: 0.58, z: 2.7, isRudolph: false, phase: 0.9 },
      { x: -0.55, z: 4.5, isRudolph: true, phase: 1.7 },
      { x: 0.55, z: 4.5, isRudolph: false, phase: 2.4 }
    ];

    offsets.forEach((cfg) => {
      const deer = new THREE.Group();
      deer.position.set(cfg.x, 0.25, cfg.z);

      const body = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.38, 0.82), deerMat);
      body.position.y = 0.25;
      deer.add(body);

      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.035, 6, 12), harnessMat);
      collar.position.set(0, 0.32, 0.32);
      deer.add(collar);

      const neck = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.38, 0.2), deerMat);
      neck.position.set(0, 0.5, 0.35);
      neck.rotation.x = 0.35;
      deer.add(neck);

      const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.36), deerMat);
      head.position.set(0, 0.68, 0.5);
      deer.add(head);

      const snout = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), bellyMat);
      snout.position.set(0, 0.65, 0.68);
      deer.add(snout);

      // Antlers
      [-0.08, 0.08].forEach((ax) => {
        const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.025, 0.36, 5), antlerMat);
        ant.position.set(ax, 0.9, 0.42);
        ant.rotation.z = -ax * 2.8;
        ant.rotation.x = -0.25;
        deer.add(ant);
      });

      // Rudolph glowing red nose on front-left leader
      if (cfg.isRudolph) {
        const nose = new THREE.Mesh(
          new THREE.SphereGeometry(0.06, 10, 10),
          new THREE.MeshBasicMaterial({ color: 0xff2233 })
        );
        nose.position.set(0, 0.67, 0.74);
        deer.add(nose);

        const noseGlow = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: getGlowTexture('rgba(255,90,90,1)', 'rgba(255,30,30,0.55)'),
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending
          })
        );
        noseGlow.scale.set(0.85, 0.85, 1);
        nose.add(noseGlow);
      }

      // 4 articulated legs
      const legs = [];
      const legOffsets = [
        [-0.12, 0.05, 0.28],
        [0.12, 0.05, 0.28],
        [-0.12, 0.05, -0.28],
        [0.12, 0.05, -0.28]
      ];
      legOffsets.forEach(([lx, ly, lz], li) => {
        const pivot = new THREE.Group();
        pivot.position.set(lx, ly, lz);
        const legMesh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.09), deerMat);
        legMesh.position.y = -0.18;
        pivot.add(legMesh);
        deer.add(pivot);
        legs.push({ pivot, isFront: li < 2 });
      });

      this.group.add(deer);
      this._reindeerList.push({
        group: deer,
        baseY: 0.25,
        phase: cfg.phase,
        legs
      });
    });
  }

  _buildReins() {
    const reinMat = new THREE.LineBasicMaterial({ color: 0xffd56b, transparent: true, opacity: 0.75 });
    [-0.4, 0.4].forEach((x) => {
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(x * 0.7, 0.95, 0.6),
        new THREE.Vector3(x * 1.3, 0.65, 2.9),
        new THREE.Vector3(x * 1.25, 0.75, 4.8)
      ]);
      this.group.add(new THREE.Line(geo, reinMat));
    });
  }

  _buildTrailPool() {
    const count = 200;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3 + 1] = -80;
      this._trailPool.push({ life: 0, maxLife: 1.2, vx: 0, vy: 0, vz: 0 });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.42,
      map: getGlowTexture('rgba(255,244,195,1)', 'rgba(255,190,70,0.45)'),
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    this._trailPoints = new THREE.Points(geo, mat);
    this.scene.add(this._trailPoints);
  }

  _buildCallStarPool() {
    const count = 80;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3 + 1] = -80;
      this._callStarData.push({ active: false, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 1.5 });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.48,
      map: getStarburstTexture(),
      color: 0xffe488,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    this._callStars = new THREE.Points(geo, mat);
    this.scene.add(this._callStars);
  }

  _spawnCallStarsBurst() {
    const pos = this._callStars.geometry.attributes.position;
    const origin = this.group.position;
    for (let i = 0; i < this._callStarData.length; i++) {
      const d = this._callStarData[i];
      pos.setXYZ(i, origin.x, origin.y + 0.5, origin.z);
      const a = Math.random() * Math.PI * 2;
      const spd = 2.0 + Math.random() * 4.0;
      d.vx = Math.cos(a) * spd;
      d.vy = (Math.random() - 0.3) * 3.5;
      d.vz = Math.sin(a) * spd;
      d.life = 0;
      d.maxLife = 1.4 + Math.random() * 1.0;
      d.active = true;
    }
    pos.needsUpdate = true;
  }

  _spawnGiftDrop() {
    const gift = new THREE.Group();
    const colors = [0xd62238, 0x1d9b5e, 0x2c82e0, 0xe8a82e];
    const boxColor = colors[Math.floor(Math.random() * colors.length)];
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.42, 0.42),
      new THREE.MeshStandardMaterial({
        color: boxColor,
        emissive: boxColor,
        emissiveIntensity: 0.35,
        roughness: 0.35
      })
    );
    gift.add(box);

    const ribbon = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.45, 0.08),
      new THREE.MeshStandardMaterial({ color: 0xffe074, roughness: 0.25, metalness: 0.8 })
    );
    gift.add(ribbon);

    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: getGlowTexture('rgba(255,240,180,0.9)', 'rgba(255,200,80,0.35)'),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    glow.scale.set(1.4, 1.4, 1);
    gift.add(glow);

    gift.position.copy(this.group.position);
    gift.position.y -= 0.4;
    this.scene.add(gift);

    this._giftDrops.push({
      mesh: gift,
      vy: -1.45,
      spin: (Math.random() - 0.5) * 2.5,
      age: 0
    });
  }

  start() {
    this.isFlying = true;
  }

  stop() {
    this.isFlying = false;
  }

  cycleSpeed() {
    if (this.speedMultiplier < 1.3) this.speedMultiplier = 1.7;
    else if (this.speedMultiplier < 2.2) this.speedMultiplier = 2.5;
    else this.speedMultiplier = 1.0;
    return this.speedMultiplier;
  }

  setFlyAroundTree() {
    this.isFlying = true;
    this._callActive = false;
    this.flightMode = 'treeOrbit';
  }

  setNormalSkyFlight() {
    this.isFlying = true;
    this.flightMode = 'sky';
  }

  callSanta(callbacks = {}) {
    this.isFlying = true;
    this._callActive = true;
    this.flightMode = 'callSanta';
    this._callTimer = 0;
    this._callGreetingShown = false;
    this._callCallbacks = callbacks;
    this._waveBoost = 1.0;
    if (typeof callbacks.onStart === 'function') callbacks.onStart();
  }

  getStatusLabel() {
    if (!this.isFlying) return 'Paused';
    if (this._callActive) return 'Visiting Tree!';
    if (this.flightMode === 'treeOrbit') return 'Circling Tree';
    return 'Flying';
  }

  update(dt, elapsed) {
    // 1. Determine target position along path
    const nextPos = new THREE.Vector3();

    if (this._callActive) {
      this._callTimer += dt;
      const t = this._callTimer;
      // 0..3s: swoop from behind mountains (0, 14, -42) toward tree orbit
      // 3..10s: circle around the tree closely & wave + drop stars + greeting
      // 10..12s: smoothly transition back to normal sky flight
      if (t < 3.0) {
        const k = THREE.MathUtils.smoothstep(t / 3.0, 0, 1);
        nextPos.set(
          THREE.MathUtils.lerp(4, 7.2, k),
          THREE.MathUtils.lerp(13.5, 6.2, k),
          THREE.MathUtils.lerp(-42, 0, k)
        );
      } else if (t < 10.0) {
        const circleAngle = ((t - 3.0) / 7.0) * Math.PI * 2.2;
        const r = 7.2;
        nextPos.set(
          Math.cos(circleAngle) * r,
          6.0 + Math.sin(t * 2.1) * 0.45,
          Math.sin(circleAngle) * r
        );
        this._waveBoost = 1.5;
        if (!this._callGreetingShown && t > 3.6) {
          this._callGreetingShown = true;
          this._spawnCallStarsBurst();
          this._spawnGiftDrop();
          if (typeof this._callCallbacks.onGreeting === 'function') {
            this._callCallbacks.onGreeting();
          }
        }
      } else {
        this._callActive = false;
        this.flightMode = 'sky';
        this._waveBoost = 0;
        if (typeof this._callCallbacks.onComplete === 'function') {
          this._callCallbacks.onComplete();
        }
        nextPos.copy(this.group.position);
      }
    } else if (this.isFlying) {
      const rate = (this.flightMode === 'treeOrbit' ? 0.55 : 0.28) * this.speedMultiplier;
      this.orbitAngle += dt * rate;

      if (this.flightMode === 'treeOrbit') {
        const r = 7.4;
        nextPos.set(
          Math.cos(this.orbitAngle) * r,
          6.4 + Math.sin(this.orbitAngle * 2) * 0.6,
          Math.sin(this.orbitAngle) * r
        );
      } else {
        // Grand scenic sky figure-ellipse over cottages, mountains & tree
        nextPos.set(
          Math.cos(this.orbitAngle) * 16.5,
          10.8 + Math.sin(this.orbitAngle * 2.0) * 1.9,
          Math.sin(this.orbitAngle) * 13.5 - 2.0
        );
      }

      // Occasional magical gift drop during flight
      this._dropCooldown -= dt * this.speedMultiplier;
      if (this._dropCooldown <= 0) {
        this._dropCooldown = 7 + Math.random() * 6;
        this._spawnGiftDrop();
      }
    } else {
      nextPos.copy(this.group.position);
    }

    // Orient sleigh forward along velocity vector
    if (this.isFlying) {
      const prev = this.group.position.clone();
      this.group.position.lerp(nextPos, Math.min(1, dt * 5.5));
      const dir = new THREE.Vector3().subVectors(this.group.position, prev);
      if (dir.lengthSq() > 0.00001) {
        const lookTarget = this.group.position.clone().add(dir);
        this.group.lookAt(lookTarget);
      }
    }

    // Animate galloping reindeer & Santa waving
    const gallopSpeed = this.isFlying ? 8.5 * this.speedMultiplier : 2.0;
    this._reindeerList.forEach((deer) => {
      const p = elapsed * gallopSpeed + deer.phase;
      deer.group.position.y = deer.baseY + Math.sin(p) * 0.14;
      deer.group.rotation.x = Math.cos(p) * 0.12;
      deer.legs.forEach((leg) => {
        const swing = Math.sin(p + (leg.isFront ? 0 : Math.PI * 0.85)) * 0.58;
        leg.pivot.rotation.x = swing;
      });
    });

    if (this._santaArm) {
      const waveSpeed = 4.5 + this._waveBoost * 3.5;
      this._santaArm.rotation.z = -0.35 + Math.sin(elapsed * waveSpeed) * (0.42 + this._waveBoost * 0.2);
    }

    // Emit golden trail particles behind sleigh runners
    if (this.isFlying) {
      const posAttr = this._trailPoints.geometry.attributes.position;
      const worldOffset = new THREE.Vector3(0, 0.1, -1.1).applyMatrix4(this.group.matrixWorld);
      for (let s = 0; s < 2; s++) {
        const idx = this._trailCursor;
        this._trailCursor = (this._trailCursor + 1) % this._trailPool.length;
        const p = this._trailPool[idx];
        p.life = 0;
        p.maxLife = 0.9 + Math.random() * 0.7;
        p.vx = (Math.random() - 0.5) * 0.6;
        p.vy = -0.2 + Math.random() * 0.5;
        p.vz = (Math.random() - 0.5) * 0.6;
        posAttr.setXYZ(
          idx,
          worldOffset.x + (Math.random() - 0.5) * 0.5,
          worldOffset.y + (Math.random() - 0.5) * 0.3,
          worldOffset.z + (Math.random() - 0.5) * 0.5
        );
      }
      posAttr.needsUpdate = true;
    }

    // Update trail pool
    const trailPos = this._trailPoints.geometry.attributes.position;
    for (let i = 0; i < this._trailPool.length; i++) {
      const p = this._trailPool[i];
      if (p.life >= p.maxLife) {
        trailPos.setY(i, -80);
        continue;
      }
      p.life += dt;
      trailPos.setXYZ(
        i,
        trailPos.getX(i) + p.vx * dt,
        trailPos.getY(i) + p.vy * dt,
        trailPos.getZ(i) + p.vz * dt
      );
    }
    trailPos.needsUpdate = true;

    // Update falling gift drops
    for (let i = this._giftDrops.length - 1; i >= 0; i--) {
      const d = this._giftDrops[i];
      d.age += dt;
      d.mesh.position.y += d.vy * dt;
      d.mesh.position.x += Math.sin(elapsed * 2 + i) * 0.35 * dt;
      d.mesh.rotation.y += d.spin * dt;
      if (d.mesh.position.y <= 0.35 || d.age > 12) {
        this.scene.remove(d.mesh);
        this._giftDrops.splice(i, 1);
      }
    }

    // Update call-Santa stars
    const callPos = this._callStars.geometry.attributes.position;
    let anyStar = false;
    for (let i = 0; i < this._callStarData.length; i++) {
      const d = this._callStarData[i];
      if (!d.active) continue;
      anyStar = true;
      d.life += dt;
      if (d.life >= d.maxLife) {
        d.active = false;
        callPos.setY(i, -80);
        continue;
      }
      callPos.setXYZ(
        i,
        callPos.getX(i) + d.vx * dt,
        callPos.getY(i) + d.vy * dt,
        callPos.getZ(i) + d.vz * dt
      );
    }
    if (anyStar) callPos.needsUpdate = true;
  }
}
