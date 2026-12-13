export class ControlPanel {
  constructor(deps) {
    this.deps = deps;
    this.ceremonyRunning = false;
    this.celebrationRunning = false;
    this._celebrationTimers = [];
    this._bannerTimeout = null;

    this._bindTabsAndHud();
    this._bindTreeControls();
    this._bindSnowControls();
    this._bindSantaControls();
    this._bindAudioControls();
    this._bindGiftAndWishModals();
    this._bindMagicAuroraFireworks();
    this._startCountdown();
  }

  _bindTabsAndHud() {
    const tabs = document.querySelectorAll('.dock-tab');
    const panels = document.querySelectorAll('.tab-panel');
    const dockBody = document.getElementById('dock-body');
    const collapseBtn = document.getElementById('btn-collapse-dock');

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        this.deps.audio.playClick();
        const target = tab.dataset.tab;
        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', String(active));
        });
        panels.forEach((p) => {
          p.classList.toggle('active', p.dataset.panel === target);
        });
        dockBody.classList.remove('collapsed');
      });
    });

    collapseBtn.addEventListener('click', () => {
      this.deps.audio.playClick();
      dockBody.classList.toggle('collapsed');
    });

    document.getElementById('btn-toggle-hud').addEventListener('click', () => {
      this.deps.audio.playClick();
      document.body.classList.toggle('hud-hidden');
    });
  }

  _bindTreeControls() {
    const { tree, sceneManager, audio } = this.deps;

    const lightsToggle = document.getElementById('toggle-tree-lights');
    lightsToggle.addEventListener('change', (e) => {
      audio.playLightSwitch(e.target.checked);
      tree.setLightsOn(e.target.checked);
    });

    document.querySelectorAll('[data-light-color]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.playClick();
        document.querySelectorAll('[data-light-color]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        tree.setColorPalette(btn.dataset.lightColor);
      });
    });

    document.querySelectorAll('[data-light-effect]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.playClick();
        document.querySelectorAll('[data-light-effect]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        tree.setLightEffect(btn.dataset.lightEffect);
      });
    });

    const starBtn = document.getElementById('btn-toggle-star');
    starBtn.addEventListener('click', () => {
      const next = !tree.starOn;
      tree.setStarOn(next);
      audio.playLightSwitch(next);
      starBtn.classList.toggle('active', next);
      starBtn.textContent = next ? '⭐ Star ON' : '☆ Star OFF';
    });

    document.getElementById('select-tree-decor').addEventListener('change', (e) => {
      audio.playSparkle();
      tree.setDecorationTheme(e.target.value);
    });

    const rotateRange = document.getElementById('range-tree-rotate');
    rotateRange.addEventListener('input', (e) => {
      tree.setAutoSpin(false);
      document.getElementById('btn-auto-rotate').classList.remove('active');
      tree.setRotationDeg(Number(e.target.value));
    });

    const autoBtn = document.getElementById('btn-auto-rotate');
    autoBtn.addEventListener('click', () => {
      audio.playClick();
      const next = !tree.autoSpin;
      tree.setAutoSpin(next);
      autoBtn.classList.toggle('active', next);
    });

    document.getElementById('btn-zoom-in').addEventListener('click', () => {
      audio.playClick();
      sceneManager.zoomBy(-2.6);
    });
    document.getElementById('btn-zoom-out').addEventListener('click', () => {
      audio.playClick();
      sceneManager.zoomBy(2.6);
    });
    document.getElementById('btn-reset-camera').addEventListener('click', () => {
      audio.playClick();
      sceneManager.setCameraPreset('hero');
    });
  }

  _bindSnowControls() {
    const { snowfall, sceneManager, audio } = this.deps;

    document.getElementById('toggle-snow').addEventListener('change', (e) => {
      audio.playClick();
      snowfall.setEnabled(e.target.checked);
    });

    document.querySelectorAll('[data-snow-level]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.playClick();
        document.querySelectorAll('[data-snow-level]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        snowfall.setLevel(btn.dataset.snowLevel);
      });
    });

    document.querySelectorAll('[data-wind]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.playClick();
        document.querySelectorAll('[data-wind]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        snowfall.setWind(btn.dataset.wind);
      });
    });

    document.getElementById('toggle-sparkle-snow').addEventListener('change', (e) => {
      audio.playClick();
      snowfall.setSparkles(e.target.checked);
    });

    const accumRange = document.getElementById('range-snow-accum');
    const accumLabel = document.getElementById('snow-accum-label');
    accumRange.addEventListener('input', (e) => {
      const pct = Number(e.target.value);
      accumLabel.textContent = `${pct}%`;
      sceneManager.setSnowAccumulation(pct / 100);
    });
  }

  _bindSantaControls() {
    const { santa, audio } = this.deps;
    const statusPill = document.getElementById('santa-status-pill');
    const speedVal = document.getElementById('santa-speed-val');

    const syncStatus = () => {
      statusPill.textContent = santa.getStatusLabel();
    };

    document.getElementById('btn-santa-start').addEventListener('click', () => {
      audio.playSleighBells();
      santa.setNormalSkyFlight();
      syncStatus();
    });

    document.getElementById('btn-santa-stop').addEventListener('click', () => {
      audio.playClick();
      santa.stop();
      syncStatus();
    });

    document.getElementById('btn-santa-speed').addEventListener('click', () => {
      audio.playClick();
      const s = santa.cycleSpeed();
      speedVal.textContent = `${s.toFixed(1).replace('.0', '')}x`;
    });

    document.getElementById('btn-santa-orbit').addEventListener('click', () => {
      audio.playSleighBells();
      santa.setFlyAroundTree();
      syncStatus();
    });

    document.getElementById('btn-call-santa').addEventListener('click', () => {
      this.triggerCallSanta();
    });
  }

  triggerCallSanta() {
    const { santa, audio } = this.deps;
    const statusPill = document.getElementById('santa-status-pill');
    audio.playSleighBells();
    santa.callSanta({
      onStart: () => {
        statusPill.textContent = 'Approaching!';
      },
      onGreeting: () => {
        audio.playSleighBells();
        audio.playSparkle();
        this.showBanner(
          'HO HO HO! MERRY CHRISTMAS!',
          'Santa Claus & his flying reindeer send warm holiday cheer!',
          'SANTA CLAUS SPECIAL DELIVERY',
          4600
        );
      },
      onComplete: () => {
        statusPill.textContent = santa.getStatusLabel();
      }
    });
  }

  _bindAudioControls() {
    const { audio } = this.deps;
    const playBtn = document.getElementById('btn-play-pause');
    const muteBtn = document.getElementById('btn-mute-audio');
    const quickMute = document.getElementById('btn-quick-mute');
    const quickIcon = document.getElementById('quick-mute-icon');
    const trackTitle = document.getElementById('track-title');
    const trackState = document.getElementById('track-state');
    const eqBars = document.getElementById('eq-bars');
    const trackItems = document.querySelectorAll('.track-item');

    const syncUI = (state) => {
      playBtn.textContent = state.isPlaying ? '⏸ Pause Music' : '▶ Play Music';
      trackTitle.textContent = state.trackName;
      trackState.textContent = state.isPlaying
        ? (state.isMuted ? 'Playing (Muted)' : 'Now playing live holiday synth')
        : 'Paused — press Play to listen';
      eqBars.classList.toggle('playing', state.isPlaying && !state.isMuted);
      muteBtn.textContent = state.isMuted ? '🔇 Muted' : '🔊 Sound On';
      quickIcon.textContent = state.isPlaying && !state.isMuted ? '🔊' : (state.isMuted ? '🔇' : '🎵');

      trackItems.forEach((item) => {
        item.classList.toggle('active', Number(item.dataset.track) === state.trackIndex);
      });
    };

    audio.onStateChange = syncUI;

    playBtn.addEventListener('click', () => {
      audio.togglePlay();
    });

    document.getElementById('btn-next-track').addEventListener('click', () => {
      audio.nextTrack();
    });

    muteBtn.addEventListener('click', () => {
      audio.toggleMute();
    });

    quickMute.addEventListener('click', () => {
      if (!audio.isPlaying) {
        audio.play();
      } else {
        audio.toggleMute();
      }
    });

    trackItems.forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.selectTrack(Number(btn.dataset.track), true);
      });
    });

    const volRange = document.getElementById('range-volume');
    const volPct = document.getElementById('volume-pct');
    volRange.addEventListener('input', (e) => {
      const v = Number(e.target.value);
      volPct.textContent = `${v}%`;
      audio.setVolume(v / 100);
    });
  }

  _bindGiftAndWishModals() {
    const { presents, wishSystem, sceneManager, audio } = this.deps;

    // Gift Modal
    const giftModal = document.getElementById('gift-modal');
    const giftText = document.getElementById('gift-message-text');
    const openedBadge = document.getElementById('gifts-opened-badge');

    this.openGiftWithUI = (giftIndex = null) => {
      audio.playGiftOpen();
      const cb = (message, count) => {
        giftText.textContent = `"${message}"`;
        openedBadge.textContent = `${Math.min(24, count)} / 24 Found`;
        giftModal.classList.remove('hidden');
      };
      if (giftIndex === null) presents.openRandomGift(cb);
      else presents.openGift(giftIndex, cb);
    };

    const closeGiftModal = () => {
      audio.playClick();
      giftModal.classList.add('hidden');
      presents.closeAllGifts();
    };

    document.getElementById('btn-close-gift').addEventListener('click', closeGiftModal);
    document.getElementById('btn-close-gift-2').addEventListener('click', closeGiftModal);
    document.getElementById('btn-another-gift').addEventListener('click', () => {
      presents.closeAllGifts();
      this.openGiftWithUI(null);
    });
    document.getElementById('btn-open-random-gift').addEventListener('click', () => {
      this.openGiftWithUI(null);
    });
    document.getElementById('btn-focus-gifts').addEventListener('click', () => {
      audio.playClick();
      sceneManager.setCameraPreset('gifts');
    });

    // Wish Modal
    const wishModal = document.getElementById('wish-modal');
    const wishForm = document.getElementById('wish-form');
    const wishInput = document.getElementById('wish-input');
    const wishCount = document.getElementById('wish-count');
    const savedWrap = document.getElementById('saved-wishes-wrap');
    const savedList = document.getElementById('saved-wishes-list');

    const renderWishList = () => {
      const list = wishSystem.getWishes();
      wishCount.textContent = `${list.length} saved star${list.length === 1 ? '' : 's'}`;
      if (list.length === 0) {
        savedWrap.classList.add('hidden');
        savedList.innerHTML = '';
        return;
      }
      savedWrap.classList.remove('hidden');
      savedList.innerHTML = '';
      list.slice(0, 6).forEach((w) => {
        const li = document.createElement('li');
        li.textContent = `⭐ ${w.text}`;
        savedList.appendChild(li);
      });
    };

    this.openWishModal = () => {
      audio.playClick();
      renderWishList();
      wishModal.classList.remove('hidden');
      setTimeout(() => wishInput.focus(), 60);
    };

    document.getElementById('btn-open-wish').addEventListener('click', this.openWishModal);
    document.getElementById('btn-close-wish').addEventListener('click', () => {
      audio.playClick();
      wishModal.classList.add('hidden');
    });

    wishForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = wishInput.value.trim();
      if (!val) return;
      wishSystem.addWish(val);
      wishInput.value = '';
      audio.playSparkle();
      renderWishList();
      wishModal.classList.add('hidden');
      this.showBanner(
        'YOUR WISH STAR IS IN THE SKY!',
        'Watch your sparkling wish float up among the winter stars.',
        'MAKE A WISH',
        3400
      );
    });

    document.getElementById('btn-clear-wishes').addEventListener('click', () => {
      audio.playClick();
      wishSystem.clearWishes();
      renderWishList();
    });
  }

  _bindMagicAuroraFireworks() {
    const { aurora, fireworks, snowman, audio, photoMode, setQualityMode } = this.deps;

    // Top Hero Buttons + Magic Panel Mirrors
    document.getElementById('btn-light-up').addEventListener('click', () => this.triggerLightUpCeremony());
    document.getElementById('btn-magic-lightup').addEventListener('click', () => this.triggerLightUpCeremony());

    document.getElementById('btn-celebrate').addEventListener('click', () => this.triggerCelebrationMode());
    document.getElementById('btn-magic-celebrate').addEventListener('click', () => this.triggerCelebrationMode());

    document.getElementById('btn-snowman-interact').addEventListener('click', () => {
      audio.playSparkle();
      snowman.triggerInteraction();
    });

    document.getElementById('select-quality').addEventListener('change', (e) => {
      audio.playClick();
      setQualityMode(e.target.value);
    });

    // Aurora
    document.getElementById('toggle-aurora').addEventListener('change', (e) => {
      audio.playClick();
      aurora.setEnabled(e.target.checked);
    });
    document.querySelectorAll('[data-aurora-palette]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.playClick();
        document.querySelectorAll('[data-aurora-palette]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        aurora.setPalette(btn.dataset.auroraPalette);
      });
    });
    const auroraRange = document.getElementById('range-aurora-intensity');
    const auroraLbl = document.getElementById('aurora-intensity-lbl');
    auroraRange.addEventListener('input', (e) => {
      const pct = Number(e.target.value);
      auroraLbl.textContent = `${pct}%`;
      aurora.setIntensity(pct / 100);
    });

    // Fireworks
    document.getElementById('btn-christmas-magic').addEventListener('click', () => {
      audio.playSparkle();
      fireworks.launchBurst();
    });
    document.getElementById('btn-firework-finale').addEventListener('click', () => {
      audio.playSparkle();
      fireworks.launchFinale();
    });
    document.getElementById('toggle-auto-fireworks').addEventListener('change', (e) => {
      audio.playClick();
      fireworks.setAutoMode(e.target.checked);
    });

    // Photo mode
    document.getElementById('btn-enter-photo').addEventListener('click', () => {
      audio.playClick();
      photoMode.enter();
    });
  }

  showBanner(heading, sub = '', eyebrow = 'CENTRAL INDUSTRIES PLC WISHES YOU', durationMs = 5200) {
    const banner = document.getElementById('ceremony-banner');
    const headingEl = document.getElementById('banner-heading');
    const subEl = document.getElementById('banner-sub');
    const eyeEl = banner.querySelector('.banner-eyebrow');

    eyeEl.textContent = eyebrow;
    headingEl.textContent = heading;
    subEl.textContent = sub;

    banner.classList.remove('hidden');
    if (this._bannerTimeout) clearTimeout(this._bannerTimeout);
    this._bannerTimeout = setTimeout(() => {
      banner.classList.add('hidden');
    }, durationMs);
  }

  triggerLightUpCeremony() {
    if (this.ceremonyRunning) return;
    this.ceremonyRunning = true;

    const { sceneManager, tree, audio } = this.deps;
    const countdownEl = document.getElementById('ceremony-countdown');
    const lightsCheckbox = document.getElementById('toggle-tree-lights');

    // 1. Darken environment & prepare tree sweep
    sceneManager.setLightingDim(0.16);
    tree.setLightsOn(false);
    tree.setStarOn(false);
    tree.setCeremonyProgress(0);

    const showNumber = (num) => {
      countdownEl.textContent = String(num);
      countdownEl.classList.remove('hidden');
      // Restart pop animation
      countdownEl.style.animation = 'none';
      void countdownEl.offsetWidth;
      countdownEl.style.animation = '';
      audio.playCountdownTick(false);
    };

    // 2. Countdown: 3... 2... 1...
    showNumber(3);
    setTimeout(() => showNumber(2), 950);
    setTimeout(() => showNumber(1), 1900);

    // 3. Ignition & Bottom-to-Top Sweep
    setTimeout(() => {
      countdownEl.classList.add('hidden');
      audio.playCountdownTick(true);
      tree.setLightsOn(true);
      lightsCheckbox.checked = true;

      const sweepStart = performance.now();
      const sweepDuration = 2200;

      const stepSweep = (now) => {
        const p = Math.min(1, (now - sweepStart) / sweepDuration);
        tree.setCeremonyProgress(p);
        if (p < 1) {
          requestAnimationFrame(stepSweep);
        } else {
          // 4. Star shines brilliantly, 5. Golden sparkles burst, 6. Music plays, 7. Banner appears
          tree.setStarOn(true);
          const starBtn = document.getElementById('btn-toggle-star');
          starBtn.classList.add('active');
          starBtn.textContent = '⭐ Star ON';

          tree.boostStar(2.6);
          tree.triggerGoldenBurst(1.35);
          audio.playSparkle();
          audio.play();
          sceneManager.setLightingDim(1.0);

          this.showBanner(
            'MERRY CHRISTMAS & HAPPY NEW YEAR!',
            'May the magic of the season illuminate every heart at Central Industries PLC',
            'CENTRAL INDUSTRIES PLC',
            6000
          );
          this.ceremonyRunning = false;
        }
      };
      requestAnimationFrame(stepSweep);
    }, 2850);
  }

  triggerCelebrationMode() {
    if (this.celebrationRunning) return;
    this.celebrationRunning = true;

    const { tree, snowfall, santa, fireworks, presents, audio } = this.deps;

    // Clear previous celebration timers if any
    this._celebrationTimers.forEach((id) => clearTimeout(id));
    this._celebrationTimers = [];

    const prevSnowLevel = snowfall.level;
    const prevEffect = tree.lightEffect;
    const prevPalette = tree.colorPalette;

    // Start festive music, intense snow, flying Santa, sparkling gifts, fireworks & lights
    audio.selectTrack(4, true); // Festive Celebration Music
    audio.playSleighBells();

    tree.setLightsOn(true);
    tree.setStarOn(true);
    tree.setColorPalette('rainbow');
    tree.setLightEffect('colorCycle');
    tree.setAutoSpin(true);
    tree.boostStar(2.2);
    tree.triggerGoldenBurst(1.4);

    snowfall.setEnabled(true);
    snowfall.setLevel('heavy');
    snowfall.setSparkles(true);

    santa.setFlyAroundTree();
    presents.setCelebrationSparkle(true);

    this.showBanner(
      "LET'S CELEBRATE CHRISTMAS!",
      'Merry Christmas & Happy New Year from Central Industries PLC!',
      'GRAND HOLIDAY CELEBRATION',
      8000
    );

    // Choreography over 18 seconds
    const waveTimes = [0, 2600, 5200, 8000, 11000, 14200];
    waveTimes.forEach((ms) => {
      this._celebrationTimers.push(
        setTimeout(() => {
          fireworks.launchFinale();
          tree.triggerGoldenBurst(1.25);
        }, ms)
      );
    });

    this._celebrationTimers.push(
      setTimeout(() => {
        tree.setLightEffect('musicSync');
        tree.setColorPalette('multicolor');
      }, 6500)
    );

    this._celebrationTimers.push(
      setTimeout(() => {
        tree.setLightEffect(prevEffect);
        tree.setColorPalette(prevPalette);
        tree.setAutoSpin(false);
        snowfall.setLevel(prevSnowLevel);
        presents.setCelebrationSparkle(false);
        santa.setNormalSkyFlight();
        this.celebrationRunning = false;
      }, 18000)
    );
  }

  _startCountdown() {
    const daysEl = document.getElementById('cd-days');
    const hoursEl = document.getElementById('cd-hours');
    const minsEl = document.getElementById('cd-mins');
    const secsEl = document.getElementById('cd-secs');
    const gridEl = document.getElementById('countdown-grid');
    const merryEl = document.getElementById('countdown-merry');

    const pad = (n) => String(n).padStart(2, '0');

    const tick = () => {
      const now = new Date();
      const year = now.getFullYear();
      const isChristmasDay = now.getMonth() === 11 && now.getDate() === 25;

      if (isChristmasDay) {
        gridEl.classList.add('hidden');
        merryEl.classList.remove('hidden');
        return;
      }

      gridEl.classList.remove('hidden');
      merryEl.classList.add('hidden');

      let target = new Date(year, 11, 25, 0, 0, 0);
      if (now > target) {
        target = new Date(year + 1, 11, 25, 0, 0, 0);
      }

      const diffMs = Math.max(0, target.getTime() - now.getTime());
      const totalSec = Math.floor(diffMs / 1000);
      const days = Math.floor(totalSec / 86400);
      const hours = Math.floor((totalSec % 86400) / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;

      daysEl.textContent = pad(days);
      hoursEl.textContent = pad(hours);
      minsEl.textContent = pad(mins);
      secsEl.textContent = pad(secs);
    };

    tick();
    setInterval(tick, 1000);
  }
}
