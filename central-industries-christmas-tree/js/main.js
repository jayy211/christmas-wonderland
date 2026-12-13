import * as THREE from 'three';
import { ChristmasAudioEngine } from './audio/christmasAudio.js';
import { SceneManager } from './scene/sceneManager.js';
import { ChristmasTree } from './scene/christmasTree.js';
import { SnowfallSystem } from './scene/snowfall.js';
import { SantaSleigh } from './scene/santaSleigh.js';
import { PresentsManager } from './scene/presents.js';
import { InteractiveSnowman } from './scene/snowman.js';
import { AuroraSystem } from './scene/aurora.js';
import { FireworksSystem } from './scene/fireworks.js';
import { WishSystem } from './scene/wishSystem.js';
import { PhotoModeController } from './ui/photoMode.js';
import { ControlPanel } from './ui/controlPanel.js';

function setLoading(percent, statusText) {
  const bar = document.getElementById('loading-progress');
  const status = document.getElementById('loading-status');
  if (bar) bar.style.width = `${percent}%`;
  if (status && statusText) status.textContent = statusText;
}

function showFallback(msg) {
  const loading = document.getElementById('loading-screen');
  if (loading) loading.classList.add('hidden');
  const banner = document.getElementById('fallback-banner');
  const msgEl = document.getElementById('fallback-message');
  if (msgEl && msg) msgEl.textContent = msg;
  if (banner) banner.classList.remove('hidden');
}

function bootstrap() {
  const container = document.getElementById('scene-container');
  if (!container) return;

  setLoading(20, 'Lighting the midnight winter sky...');

  let sceneManager;
  try {
    sceneManager = new SceneManager(container);
  } catch (err) {
    console.error('WebGL initialization failed:', err);
    showFallback('Your browser or device does not support WebGL 3D rendering. Please enable hardware acceleration or try Chrome/Edge/Safari.');
    return;
  }

  setLoading(45, 'Sculpting the Christmas tree & cozy cottages...');
  const audio = new ChristmasAudioEngine();
  const tree = new ChristmasTree(sceneManager.scene);
  const snowfall = new SnowfallSystem(sceneManager.scene);
  const santa = new SantaSleigh(sceneManager.scene);
  const presents = new PresentsManager(sceneManager.scene);
  const snowman = new InteractiveSnowman(sceneManager.scene);
  const aurora = new AuroraSystem(sceneManager.scene);
  const fireworks = new FireworksSystem(sceneManager.scene, () => audio.playFireworkBurst());
  const wishSystem = new WishSystem(sceneManager.scene);

  setLoading(75, 'Tuning sleigh bells & holiday melodies...');
  const photoMode = new PhotoModeController({
    sceneManager,
    snowfall,
    audio,
    onStateChange: () => {}
  });

  let qualityMode = 'auto';
  const setQualityMode = (mode) => {
    qualityMode = mode;
    if (mode !== 'auto') {
      sceneManager.setQuality(mode);
    } else {
      sceneManager.setQuality('high');
    }
  };

  const controlPanel = new ControlPanel({
    audio,
    sceneManager,
    tree,
    snowfall,
    santa,
    presents,
    snowman,
    aurora,
    fireworks,
    wishSystem,
    photoMode,
    setQualityMode
  });

  // 3D Pointer Interaction (Gifts, Snowman, Wish Star)
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const tooltip = document.getElementById('hover-tooltip');
  const canvas = sceneManager.renderer.domElement;

  const interactiveTargets = [
    ...presents.clickableMeshes,
    ...snowman.clickableMeshes,
    ...wishSystem.clickableMeshes
  ];

  let downPos = { x: 0, y: 0 };

  const updatePointer = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  };

  canvas.addEventListener('pointerdown', (e) => {
    downPos = { x: e.clientX, y: e.clientY };
  });

  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    updatePointer(e.clientX, e.clientY);
    raycaster.setFromCamera(pointer, sceneManager.camera);
    const hits = raycaster.intersectObjects(interactiveTargets, false);

    if (hits.length > 0) {
      const obj = hits[0].object;
      canvas.style.cursor = 'pointer';
      tooltip.style.left = `${e.clientX}px`;
      tooltip.style.top = `${e.clientY}px`;
      tooltip.classList.remove('hidden');

      if (obj.userData.giftIndex !== undefined) {
        presents.setHovered(obj.userData.giftIndex);
        tooltip.textContent = '🎁 Click to open present';
      } else if (obj.userData.isSnowman) {
        presents.setHovered(-1);
        tooltip.textContent = '⛄ Click to play with Snowman';
      } else if (obj.userData.isWishStar) {
        presents.setHovered(-1);
        tooltip.textContent = '⭐ Click to Make a Wish';
      }
    } else {
      canvas.style.cursor = 'grab';
      presents.setHovered(-1);
      tooltip.classList.add('hidden');
    }
  });

  canvas.addEventListener('pointerup', (e) => {
    const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
    if (dist > 8) return; // Was a camera orbit drag, not a tap/click

    updatePointer(e.clientX, e.clientY);
    raycaster.setFromCamera(pointer, sceneManager.camera);
    const hits = raycaster.intersectObjects(interactiveTargets, false);
    if (hits.length === 0) return;

    const obj = hits[0].object;
    if (obj.userData.giftIndex !== undefined) {
      controlPanel.openGiftWithUI(obj.userData.giftIndex);
    } else if (obj.userData.isSnowman) {
      audio.playSparkle();
      snowman.triggerInteraction();
    } else if (obj.userData.isWishStar) {
      controlPanel.openWishModal();
    }
  });

  // Finish loading screen smoothly
  setLoading(100, 'Welcome to Central Industries PLC Christmas Wonderland!');
  setTimeout(() => {
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) loadingScreen.classList.add('fade-out');
  }, 450);

  // Main Animation Loop + Auto Quality Monitor
  const clock = new THREE.Clock();
  let fpsFrames = 0;
  let fpsTimer = 0;
  let downgraded = false;

  const animate = () => {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const elapsed = clock.elapsedTime;

    // Adaptive FPS check for lower-powered devices
    if (qualityMode === 'auto' && !downgraded) {
      fpsFrames++;
      fpsTimer += dt;
      if (fpsTimer >= 2.5) {
        const fps = fpsFrames / fpsTimer;
        if (fps < 26) {
          sceneManager.setQuality('low');
          if (snowfall.level === 'heavy') snowfall.setLevel('medium');
          downgraded = true;
        }
        fpsFrames = 0;
        fpsTimer = 0;
      }
    }

    const energy = audio.getEnergy();
    sceneManager.update(dt, elapsed);
    tree.update(dt, elapsed, energy);
    snowfall.update(dt, elapsed);
    santa.update(dt, elapsed);
    presents.update(dt, elapsed);
    snowman.update(dt, elapsed);
    aurora.update(elapsed);
    fireworks.update(dt);
    wishSystem.update(dt, elapsed);

    sceneManager.render();
  };

  animate();
}

window.addEventListener('DOMContentLoaded', bootstrap);
