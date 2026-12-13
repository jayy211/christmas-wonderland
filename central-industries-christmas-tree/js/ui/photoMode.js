export class PhotoModeController {
  constructor({ sceneManager, snowfall, audio, onStateChange }) {
    this.sceneManager = sceneManager;
    this.snowfall = snowfall;
    this.audio = audio;
    this.onStateChange = onStateChange;
    this.active = false;

    this.bar = document.getElementById('photo-mode-bar');
    this.greetingOverlay = document.getElementById('photo-greeting-overlay');
    this.angleSelect = document.getElementById('photo-angle-select');
    this.lightingSelect = document.getElementById('photo-lighting-select');
    this.snowToggle = document.getElementById('photo-snow-toggle');
    this.greetingToggle = document.getElementById('photo-greeting-toggle');
    this.btnExit = document.getElementById('btn-exit-photo');
    this.btnCapture = document.getElementById('btn-capture-photo');

    this._bindEvents();
  }

  _bindEvents() {
    this.btnExit.addEventListener('click', () => {
      this.audio.playClick();
      this.exit();
    });

    this.angleSelect.addEventListener('change', (e) => {
      this.audio.playClick();
      this.sceneManager.setCameraPreset(e.target.value);
    });

    this.lightingSelect.addEventListener('change', (e) => {
      this.audio.playClick();
      this.sceneManager.setLightingMood(e.target.value);
    });

    this.snowToggle.addEventListener('change', (e) => {
      this.audio.playClick();
      this.snowfall.setEnabled(e.target.checked);
    });

    this.greetingToggle.addEventListener('change', () => {
      this.audio.playClick();
      this._syncGreetingPreview();
    });

    this.btnCapture.addEventListener('click', () => {
      this.audio.playSparkle();
      this.captureAndDownload();
    });
  }

  _syncGreetingPreview() {
    if (this.greetingToggle.checked) {
      this.greetingOverlay.classList.remove('hidden');
    } else {
      this.greetingOverlay.classList.add('hidden');
    }
  }

  enter() {
    this.active = true;
    document.querySelectorAll('.ui-chrome').forEach((el) => el.classList.add('hidden'));
    this.bar.classList.remove('hidden');
    this.snowToggle.checked = this.snowfall.enabled;
    this._syncGreetingPreview();
    if (typeof this.onStateChange === 'function') this.onStateChange(true);
  }

  exit() {
    this.active = false;
    document.querySelectorAll('.ui-chrome').forEach((el) => el.classList.remove('hidden'));
    this.bar.classList.add('hidden');
    this.sceneManager.setLightingMood('cinematic');
    this.lightingSelect.value = 'cinematic';
    if (typeof this.onStateChange === 'function') this.onStateChange(false);
  }

  captureAndDownload() {
    // Force a fresh render right before snapshot
    this.sceneManager.render();
    const glCanvas = this.sceneManager.renderer.domElement;

    const out = document.createElement('canvas');
    out.width = glCanvas.width;
    out.height = glCanvas.height;
    const ctx = out.getContext('2d');
    ctx.drawImage(glCanvas, 0, 0);

    if (this.greetingToggle.checked) {
      const w = out.width;
      const h = out.height;

      // Subtle festive golden border
      const pad = Math.max(16, Math.round(Math.min(w, h) * 0.025));
      ctx.strokeStyle = 'rgba(255, 212, 112, 0.65)';
      ctx.lineWidth = Math.max(2, Math.round(w * 0.0025));
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

      // Soft bottom vignette for crisp typography
      const grad = ctx.createLinearGradient(0, h * 0.72, 0, h);
      grad.addColorStop(0, 'rgba(4, 8, 24, 0)');
      grad.addColorStop(1, 'rgba(4, 8, 24, 0.78)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, h * 0.72, w, h * 0.28);

      const fontSize = Math.max(20, Math.round(w * 0.026));
      ctx.font = `700 ${fontSize}px Cinzel, Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#ffd470';
      ctx.fillText('Merry Christmas from Central Industries PLC!', w / 2, h - pad * 2.1);

      ctx.font = `500 ${Math.round(fontSize * 0.56)}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillStyle = '#dcebff';
      ctx.fillText('Wishing you warmth, joy, and a sparkling New Year', w / 2, h - pad * 1.15);
    }

    const link = document.createElement('a');
    link.download = 'Central-Industries-PLC-Christmas-Card.png';
    link.href = out.toDataURL('image/png');
    link.click();
  }
}
