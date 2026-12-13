import * as THREE from 'three';

export class InteractiveSnowman {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.position.set(-4.8, 0, 2.9);
    this.group.rotation.y = 0.48;
    this.scene.add(this.group);

    this.clickableMeshes = [];
    this.action = 'idle'; // 'idle' | 'wave' | 'dance' | 'snowball'
    this._actionTimer = 0;
    this._cycleIdx = 0;

    this._rightArm = null;
    this._leftArm = null;
    this._headGroup = null;
    this._snowball = null;
    this._snowballActive = false;
    this._snowballVel = new THREE.Vector3();

    this._buildSnowman();
  }

  _buildSnowman() {
    const snowMat = new THREE.MeshStandardMaterial({ color: 0xf0f6ff, roughness: 0.78 });
    const coalMat = new THREE.MeshStandardMaterial({ color: 0x181c26, roughness: 0.6 });
    const carrotMat = new THREE.MeshStandardMaterial({ color: 0xff6e1a, roughness: 0.5 });
    const scarfMat = new THREE.MeshStandardMaterial({ color: 0xc91e34, roughness: 0.65 });
    const hatMat = new THREE.MeshStandardMaterial({ color: 0x1a1d28, roughness: 0.55 });
    const twigMat = new THREE.MeshStandardMaterial({ color: 0x4d3019, roughness: 0.9 });

    const reg = (m) => {
      m.userData.isSnowman = true;
      m.castShadow = true;
      m.receiveShadow = true;
      this.clickableMeshes.push(m);
      return m;
    };

    // Bottom, torso, head
    const base = reg(new THREE.Mesh(new THREE.SphereGeometry(0.72, 18, 16), snowMat));
    base.position.y = 0.62;
    base.scale.set(1.05, 0.92, 1.05);
    this.group.add(base);

    const torso = reg(new THREE.Mesh(new THREE.SphereGeometry(0.52, 18, 16), snowMat));
    torso.position.y = 1.48;
    this.group.add(torso);

    // Coal buttons
    [1.3, 1.5, 1.68].forEach((by) => {
      const btn = reg(new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), coalMat));
      btn.position.set(0, by, 0.49);
      this.group.add(btn);
    });

    // Cozy Scarf
    const scarf = reg(new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.085, 8, 18), scarfMat));
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 1.88;
    this.group.add(scarf);

    const scarfTail = reg(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.07), scarfMat));
    scarfTail.position.set(0.24, 1.65, 0.34);
    scarfTail.rotation.z = -0.18;
    this.group.add(scarfTail);

    // Head Group
    this._headGroup = new THREE.Group();
    this._headGroup.position.y = 2.22;
    const head = reg(new THREE.Mesh(new THREE.SphereGeometry(0.37, 16, 16), snowMat));
    this._headGroup.add(head);

    // Eyes
    [-0.12, 0.12].forEach((ex) => {
      const eye = reg(new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), coalMat));
      eye.position.set(ex, 0.08, 0.33);
      this._headGroup.add(eye);
    });

    // Carrot Nose
    const nose = reg(new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.32, 10), carrotMat));
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 0.0, 0.46);
    this._headGroup.add(nose);

    // Top Hat
    const brim = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 16), hatMat));
    brim.position.y = 0.32;
    this._headGroup.add(brim);

    const band = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.09, 16), scarfMat));
    band.position.y = 0.39;
    this._headGroup.add(band);

    const crown = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.26, 0.38, 16), hatMat));
    crown.position.y = 0.56;
    this._headGroup.add(crown);

    this.group.add(this._headGroup);

    // Stick Arms
    this._leftArm = new THREE.Group();
    this._leftArm.position.set(-0.46, 1.62, 0);
    const lTwig = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.65, 6), twigMat));
    lTwig.rotation.z = 1.05;
    lTwig.position.set(-0.26, 0.12, 0);
    this._leftArm.add(lTwig);
    this.group.add(this._leftArm);

    this._rightArm = new THREE.Group();
    this._rightArm.position.set(0.46, 1.62, 0);
    const rTwig = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.65, 6), twigMat));
    rTwig.rotation.z = -1.05;
    rTwig.position.set(0.26, 0.12, 0);
    this._rightArm.add(rTwig);
    this.group.add(this._rightArm);

    // Thrown snowball mesh
    this._snowball = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x99ccff, emissiveIntensity: 0.35 })
    );
    this._snowball.visible = false;
    this.scene.add(this._snowball);
  }

  triggerInteraction() {
    const actions = ['wave', 'dance', 'snowball'];
    this.action = actions[this._cycleIdx % actions.length];
    this._cycleIdx++;
    this._actionTimer = 0;

    if (this.action === 'snowball') {
      this._snowball.visible = true;
      this._snowball.position.set(this.group.position.x + 0.4, 1.9, this.group.position.z + 0.4);
      this._snowballVel.set(2.4, 4.6, 3.8);
      this._snowballActive = true;
    }
    return this.action;
  }

  update(dt, elapsed) {
    if (this.action !== 'idle') {
      this._actionTimer += dt;
      if (this._actionTimer > 3.2) {
        this.action = 'idle';
        this.group.position.y = 0;
        this.group.rotation.z = 0;
      }
    }

    if (this.action === 'wave') {
      this._rightArm.rotation.z = 0.75 + Math.sin(elapsed * 11) * 0.55;
      this._headGroup.rotation.z = Math.sin(elapsed * 4) * 0.12;
    } else if (this.action === 'dance') {
      this.group.position.y = Math.abs(Math.sin(elapsed * 7.5)) * 0.32;
      this.group.rotation.z = Math.sin(elapsed * 7.5) * 0.12;
      this._rightArm.rotation.z = Math.sin(elapsed * 9) * 0.5;
      this._leftArm.rotation.z = -Math.sin(elapsed * 9) * 0.5;
    } else if (this.action === 'snowball') {
      const swing = Math.sin(Math.min(1, this._actionTimer * 4) * Math.PI);
      this._rightArm.rotation.x = -swing * 1.3;
      this._rightArm.rotation.z = swing * 0.6;
    } else {
      // Gentle idle sway
      this.group.position.y = 0;
      this.group.rotation.z = 0;
      this._rightArm.rotation.x = 0;
      this._rightArm.rotation.z = Math.sin(elapsed * 1.4) * 0.08;
      this._leftArm.rotation.z = -Math.sin(elapsed * 1.4) * 0.08;
      this._headGroup.rotation.z = Math.sin(elapsed * 1.1) * 0.05;
    }

    if (this._snowballActive) {
      this._snowballVel.y -= 9.5 * dt;
      this._snowball.position.addScaledVector(this._snowballVel, dt);
      if (this._snowball.position.y <= 0.1) {
        this._snowballActive = false;
        this._snowball.visible = false;
      }
    }
  }
}
