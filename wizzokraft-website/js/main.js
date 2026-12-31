    (function () {
      try {
        const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let is8fps = false;
        let soundOn = false;

      // Preferences carried from page to page for the length of the visit
      const remember = (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} };
      const recall = (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
      remember('wk-visited', '1');
        /* SOUND OFF FOR NOW. To bring it back: remove the "// " from the start of each line down to "END OF SOUND",
           delete the empty playPop line below it, and uncomment the two sound buttons in each HTML page. */
//         let audioCtx = null;
//         let ambientNodes = null;
//
//         /* ---------------------------------------------------------------------
//            WEB AUDIO API: WARM LO-FI AMBIENT HARMONIC PAD + CRISP TACTILE SFX
//         --------------------------------------------------------------------- */
//         function ensureAudioCtx() {
//           if (!audioCtx) {
//             const AC = window.AudioContext || window.webkitAudioContext;
//             if (AC) audioCtx = new AC();
//           }
//           if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
//           return audioCtx;
//         }
//
//         function startAmbientPad() {
//           const ctx = ensureAudioCtx();
//           if (!ctx || ambientNodes) return;
//           const master = ctx.createGain();
//           master.gain.setValueAtTime(0.0001, ctx.currentTime);
//           master.gain.exponentialRampToValueAtTime(0.028, ctx.currentTime + 1.2);
//
//           const filter = ctx.createBiquadFilter();
//           filter.type = 'lowpass';
//           filter.frequency.setValueAtTime(520, ctx.currentTime);
//
//           // Warm major-7th lo-fi chord (C3, G3, B3, E4)
//           const freqs = [130.81, 196.0, 246.94, 329.63];
//           const oscs = freqs.map((f, i) => {
//             const osc = ctx.createOscillator();
//             osc.type = i % 2 === 0 ? 'sine' : 'triangle';
//             osc.frequency.setValueAtTime(f, ctx.currentTime);
//             osc.detune.setValueAtTime((i - 1.5) * 4, ctx.currentTime);
//             osc.connect(filter);
//             osc.start();
//             return osc;
//           });
//
//           filter.connect(master);
//           master.connect(ctx.destination);
//           ambientNodes = { master, oscs };
//         }
//
//         function stopAmbientPad() {
//           if (!ambientNodes || !audioCtx) return;
//           const { master, oscs } = ambientNodes;
//           master.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.45);
//           setTimeout(() => {
//             oscs.forEach((o) => { try { o.stop(); } catch (e) {} });
//           }, 500);
//           ambientNodes = null;
//         }
//
//         function playPop(freq, dur, type) {
//           if (!soundOn) return;
//           const ctx = ensureAudioCtx();
//           if (!ctx) return;
//           const osc = ctx.createOscillator();
//           const gain = ctx.createGain();
//           osc.type = type || 'triangle';
//           osc.frequency.setValueAtTime(freq || 520, ctx.currentTime);
//           gain.gain.setValueAtTime(0.055, ctx.currentTime);
//           gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (dur || 0.08));
//           osc.connect(gain);
//           gain.connect(ctx.destination);
//           osc.start();
//           osc.stop(ctx.currentTime + (dur || 0.08));
//         }
//
//         const soundToggleBtn = document.getElementById('soundToggleBtn');
//         const soundToggleMenu = document.getElementById('soundToggleMenu');
//         const soundDot = document.getElementById('soundDot');
//         const soundLabel = document.getElementById('soundLabel');
//
//         function toggleSound() {
//           soundOn = !soundOn;
//         remember('wk-sound', soundOn ? 'on' : 'off');
//           if (soundOn) {
//             startAmbientPad();
//             playPop(640, 0.09, 'sine');
//           } else {
//             stopAmbientPad();
//           }
//           const txt = soundOn ? '\u266A SOUND: ON' : '\u266A SOUND: OFF';
//           if (soundLabel) soundLabel.textContent = txt;
//           if (soundToggleMenu) soundToggleMenu.textContent = txt;
//           if (soundToggleBtn) soundToggleBtn.setAttribute('aria-pressed', String(soundOn));
//           if (soundDot) {
//             soundDot.classList.toggle('bg-wgreen', soundOn);
//             soundDot.classList.toggle('bg-charcoal/40', !soundOn);
//           }
//         }
//         if (soundToggleBtn) soundToggleBtn.addEventListener('click', toggleSound);
//         if (soundToggleMenu) soundToggleMenu.addEventListener('click', toggleSound);
//
//       // Browsers only allow audio after a user gesture, so resume on the first one
//       if (recall('wk-sound') === 'on') {
//         const resumeSound = (e) => {
//           window.removeEventListener('pointerdown', resumeSound);
//           window.removeEventListener('keydown', resumeSound);
//           const onToggle = e.target.closest && e.target.closest('#soundToggleBtn, #soundToggleMenu');
//           if (!soundOn && !onToggle) toggleSound();
//         };
//         window.addEventListener('pointerdown', resumeSound);
//         window.addEventListener('keydown', resumeSound);
//       }
        /* END OF SOUND */
        function playPop() {} // other buttons still call this, so it stays as a silent stand-in

        /* ---------------------------------------------------------------------
           MOTION RHYTHM TOGGLE: FLUID vs 8 FPS STOP-MOTION
        --------------------------------------------------------------------- */
        const rhythmToggleBtn = document.getElementById('rhythmToggleBtn');
        const rhythmToggleMenu = document.getElementById('rhythmToggleMenu');
        const rhythmLabel = document.getElementById('rhythmLabel');
        const rhythmDot = document.getElementById('rhythmDot');

        function toggleRhythm() {
          is8fps = !is8fps;
        remember('wk-rhythm', is8fps ? '8fps' : 'fluid');
          document.body.classList.toggle('mode-8fps', is8fps);
          if (rhythmLabel) rhythmLabel.textContent = is8fps ? 'RHYTHM: 8 FPS' : 'RHYTHM: FLUID';
          if (rhythmToggleMenu) rhythmToggleMenu.textContent = is8fps ? '8 FPS' : 'FLUID';
          if (rhythmToggleBtn) rhythmToggleBtn.setAttribute('aria-pressed', String(is8fps));
          if (rhythmDot) {
            rhythmDot.classList.toggle('bg-charcoal', is8fps);
            rhythmDot.classList.toggle('bg-wgreen', !is8fps);
          }
          playPop(is8fps ? 420 : 580, 0.07, 'triangle');
        }
        if (rhythmToggleBtn) rhythmToggleBtn.addEventListener('click', toggleRhythm);
        if (rhythmToggleMenu) rhythmToggleMenu.addEventListener('click', toggleRhythm);
      if (recall('wk-rhythm') === '8fps') toggleRhythm();

        /* ---------------------------------------------------------------------
           YEAR & LIVE AHMEDABAD IST DATELINE / CLOCK
        --------------------------------------------------------------------- */
        const yearNow = document.getElementById('yearNow');
        if (yearNow) yearNow.textContent = new Date().getFullYear();

        const heroDateline = document.getElementById('heroDateline');
        const menuLiveClock = document.getElementById('menuLiveClock');

        function updateClocks() {
          const now = new Date();
          const dateStr = now.toLocaleDateString('en-IN', {
            timeZone: 'Asia/Kolkata',
            day: '2-digit',
            month: 'short',
            year: 'numeric'
          }).toUpperCase();
          const timeStr = now.toLocaleTimeString('en-IN', {
            timeZone: 'Asia/Kolkata',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true
          }).toUpperCase();
          if (heroDateline) heroDateline.textContent = `AHMEDABAD \u2022 ${dateStr} \u2022 ${timeStr} IST`;
          if (menuLiveClock) menuLiveClock.textContent = `${timeStr} IST`;
        }
        updateClocks();
        setInterval(updateClocks, 1000);

        /* ---------------------------------------------------------------------
           1. MAX MILKIN-INSPIRED PRELOADER (00 -> 100 STEPPED COUNTER)
        --------------------------------------------------------------------- */
        const preloader = document.getElementById('preloader');
        const preloaderCounter = document.getElementById('preloaderCounter');
        const skipPreloaderBtn = document.getElementById('skipPreloaderBtn');
        let preloaderDone = false;

        function finishPreloader() {
          if (preloaderDone || !preloader) return;
          preloaderDone = true;
          preloader.classList.add('is-parting');
          setTimeout(() => preloader.classList.add('is-done'), 740);
        }

        if (preloader && preloaderCounter) {
          if (prefersReduced) {
            preloader.classList.add('is-done');
          } else {
            const steps = [0, 14, 28, 43, 59, 74, 88, 96, 100];
            let sIdx = 0;
            const interval = setInterval(() => {
              if (preloaderDone) { clearInterval(interval); return; }
              preloaderCounter.textContent = String(steps[sIdx]).padStart(2, '0');
              sIdx++;
              if (sIdx >= steps.length) {
                clearInterval(interval);
                setTimeout(finishPreloader, 180);
              }
            }, 130);
          }
        }
        if (skipPreloaderBtn) skipPreloaderBtn.addEventListener('click', finishPreloader);

        /* ---------------------------------------------------------------------
           2. TRIONN FULL-SCREEN SPLIT MENU OVERLAY
        --------------------------------------------------------------------- */
        const trionnMenuOverlay = document.getElementById('trionnMenuOverlay');
        const openMenuBtn = document.getElementById('openMenuBtn');
        const closeMenuBtn = document.getElementById('closeMenuBtn');
        const menuItems = document.querySelectorAll('.menu-link-item');

        function setMenuOpen(open) {
          if (!trionnMenuOverlay) return;
          trionnMenuOverlay.classList.toggle('is-open', open);
          document.documentElement.style.overflow = open ? 'hidden' : '';
          if (openMenuBtn) openMenuBtn.setAttribute('aria-expanded', String(open));
          menuItems.forEach((item, i) => {
            item.style.transitionDelay = open ? `${0.14 + i * 0.04}s` : '0s';
          });
          playPop(open ? 560 : 380, 0.08, 'sine');
        }

        if (openMenuBtn) openMenuBtn.addEventListener('click', () => setMenuOpen(true));
        if (closeMenuBtn) closeMenuBtn.addEventListener('click', () => setMenuOpen(false));
        document.querySelectorAll('.menu-nav-link').forEach((link) => {
          link.addEventListener('click', () => setMenuOpen(false));
        });
        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape' && trionnMenuOverlay && trionnMenuOverlay.classList.contains('is-open')) {
            setMenuOpen(false);
          }
        });

        /* ---------------------------------------------------------------------
           GEOMETRIC BOX SHARD PARTICLE ENGINE (ONLY BRAND 5 COLORS)
        --------------------------------------------------------------------- */
        const particleCanvas = document.getElementById('particleCanvas');
        const pCtx = particleCanvas ? particleCanvas.getContext('2d') : null;
        let shards = [];

        function resizeParticles() {
          if (!particleCanvas) return;
          particleCanvas.width = window.innerWidth;
          particleCanvas.height = window.innerHeight;
        }
        resizeParticles();
        window.addEventListener('resize', resizeParticles);

        function burstShards(x, y, count) {
          if (prefersReduced || !pCtx) return;
          const colors = ['#7FAD3D', '#FFD522', '#343536', '#FAF9F3', '#EDF3E2'];
          for (let i = 0; i < (count || 28); i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 3 + Math.random() * 8;
            shards.push({
              x, y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 2.2,
              w: 6 + Math.random() * 10,
              h: 5 + Math.random() * 8,
              rot: Math.random() * Math.PI,
              vrot: (Math.random() - 0.5) * 0.28,
              color: colors[i % colors.length],
              life: 1
            });
          }
        }

        function tickParticles() {
          if (pCtx) {
            pCtx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
            if (shards.length > 0) {
              shards = shards.filter((s) => s.life > 0.02);
              shards.forEach((s) => {
                s.x += s.vx;
                s.y += s.vy;
                s.vy += 0.18;
                s.rot += s.vrot;
                s.life -= 0.018;
                pCtx.save();
                pCtx.globalAlpha = Math.max(0, s.life);
                pCtx.translate(s.x, s.y);
                pCtx.rotate(s.rot);
                pCtx.fillStyle = s.color;
                pCtx.strokeStyle = '#343536';
                pCtx.lineWidth = 1.5;
                pCtx.fillRect(-s.w / 2, -s.h / 2, s.w, s.h);
                pCtx.strokeRect(-s.w / 2, -s.h / 2, s.w, s.h);
                pCtx.restore();
              });
            }
          }
          requestAnimationFrame(tickParticles);
        }
        requestAnimationFrame(tickParticles);

        /* ---------------------------------------------------------------------
           3. HERO ORGANIC MESH (STRIPE) + CURSOR-REACTIVE LEDGER GRID (MONEY IN CHECK)
        --------------------------------------------------------------------- */
        const heroCanvas = document.getElementById('heroCanvas');
        const homeSection = document.getElementById('home');
        const hCtx = heroCanvas ? heroCanvas.getContext('2d') : null;
        let heroMouse = { x: -999, y: -999 };
        let meshTime = 0;

        function resizeHeroCanvas() {
          if (!heroCanvas || !homeSection) return;
          heroCanvas.width = homeSection.clientWidth;
          heroCanvas.height = homeSection.clientHeight;
        }
        resizeHeroCanvas();
        window.addEventListener('resize', resizeHeroCanvas);

        if (homeSection) {
          homeSection.addEventListener('mousemove', (e) => {
            const r = homeSection.getBoundingClientRect();
            heroMouse.x = e.clientX - r.left;
            heroMouse.y = e.clientY - r.top;
          });
          homeSection.addEventListener('mouseleave', () => {
            heroMouse.x = -999; heroMouse.y = -999;
          });
        }

        function drawHeroCanvas() {
          if (hCtx && heroCanvas) {
            const w = heroCanvas.width;
            const h = heroCanvas.height;
            hCtx.clearRect(0, 0, w, h);

            if (!prefersReduced) meshTime += is8fps ? 0.004 : 0.008;

            // Organic color mesh ribbons strictly using Sage, Green & Yellow
            const bands = [
              { color: 'rgba(237, 243, 226, 0.92)', yBase: h * 0.34, amp: 46, freq: 0.0021, spd: 1.0 },
              { color: 'rgba(127, 173, 61, 0.10)', yBase: h * 0.62, amp: 52, freq: 0.0017, spd: 1.3 },
              { color: 'rgba(255, 213, 34, 0.11)', yBase: h * 0.79, amp: 38, freq: 0.0025, spd: 0.85 }
            ];
            bands.forEach((b) => {
              hCtx.beginPath();
              hCtx.moveTo(0, h);
              for (let x = 0; x <= w; x += 28) {
                const y = b.yBase + Math.sin(x * b.freq + meshTime * b.spd) * b.amp + Math.cos(x * b.freq * 0.5 - meshTime) * 16;
                hCtx.lineTo(x, y);
              }
              hCtx.lineTo(w, h);
              hCtx.closePath();
              hCtx.fillStyle = b.color;
              hCtx.fill();
            });

            // Architectural ledger-dot grid rippling away from cursor
            const step = 42;
            hCtx.fillStyle = 'rgba(52, 53, 54, 0.22)';
            for (let gx = step / 2; gx < w; gx += step) {
              for (let gy = step / 2; gy < h; gy += step) {
                const dx = gx - heroMouse.x;
                const dy = gy - heroMouse.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                let ox = 0, oy = 0;
                if (!prefersReduced && dist < 115 && dist > 0.1) {
                  const push = (1 - dist / 115) * 15;
                  ox = (dx / dist) * push;
                  oy = (dy / dist) * push;
                }
                hCtx.beginPath();
                hCtx.arc(gx + ox, gy + oy, 1.45, 0, Math.PI * 2);
                hCtx.fill();
              }
            }
          }
          requestAnimationFrame(drawHeroCanvas);
        }
        requestAnimationFrame(drawHeroCanvas);

        /* ---------------------------------------------------------------------
           HOLD-TO-BREAK-THE-BOX PHYSICS BUTTON + LIVING SPIRAL PARALLAX
        --------------------------------------------------------------------- */
        const holdBreakBtn = document.getElementById('holdBreakBtn');
        const holdRingProgress = document.getElementById('holdRingProgress');
        const holdBreakLabel = document.getElementById('holdBreakLabel');
        const shatterWordFrame = document.getElementById('shatterWordFrame');
        const heroSpiralStage = document.getElementById('heroSpiralStage');
        const heroSpiralSvg = document.getElementById('heroSpiralSvg');
        const heroSpiralCaptionText = document.getElementById('heroSpiralCaptionText');

        const spiralQuotes = [
          'WE SEE WHAT OTHERS OVERLOOK.',
          'THE BOX WAS BROKEN.',
          'QUESTION THE SCRIPT.',
          'LESS CORPORATE NOISE.'
        ];
        let qIdx = 0;

        let holdRaf = null;
        let holdStart = 0;
        const holdDuration = 950; // ~1 second hold

        function resetHoldRing() {
          if (holdRaf) cancelAnimationFrame(holdRaf);
          holdRaf = null;
          if (holdRingProgress) holdRingProgress.style.strokeDashoffset = '88';
        }

        function triggerBoxShatter(cx, cy) {
          if (shatterWordFrame) shatterWordFrame.classList.toggle('is-shattered');
          qIdx = (qIdx + 1) % spiralQuotes.length;
          if (heroSpiralCaptionText) heroSpiralCaptionText.textContent = spiralQuotes[qIdx];
          if (holdBreakLabel) holdBreakLabel.textContent = 'BOX BROKEN! HOLD AGAIN';
          burstShards(cx, cy, 42);
          playPop(680, 0.14, 'triangle');
          setTimeout(() => {
            if (holdBreakLabel) holdBreakLabel.textContent = 'HOLD TO BREAK THE BOX';
          }, 2200);
        }

        function startHold(e) {
          e.preventDefault();
          holdStart = performance.now();
          playPop(340, 0.05, 'sine');
          const rect = holdBreakBtn.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;

          function stepHold(now) {
            const p = Math.min(1, (now - holdStart) / holdDuration);
            if (holdRingProgress) holdRingProgress.style.strokeDashoffset = String(88 * (1 - p));
            if (p < 1) {
              holdRaf = requestAnimationFrame(stepHold);
            } else {
              resetHoldRing();
              triggerBoxShatter(cx, cy);
            }
          }
          holdRaf = requestAnimationFrame(stepHold);
        }

        if (holdBreakBtn) {
          holdBreakBtn.addEventListener('mousedown', startHold);
          holdBreakBtn.addEventListener('touchstart', startHold, { passive: false });
          ['mouseup', 'mouseleave', 'touchend', 'touchcancel'].forEach((ev) => {
            holdBreakBtn.addEventListener(ev, resetHoldRing);
          });
        }

        if (heroSpiralStage && heroSpiralSvg) {
          heroSpiralStage.addEventListener('mousemove', (e) => {
            if (prefersReduced) return;
            const r = heroSpiralStage.getBoundingClientRect();
            const px = ((e.clientX - r.left) / r.width - 0.5) * 20;
            const py = ((e.clientY - r.top) / r.height - 0.5) * 20;
            heroSpiralSvg.style.transform = `translate(${px}px, ${py}px)`;
          });
          // Hovering winds the emblem up; leaving lets it settle back
        const emblemSpeed = (rate) => {
          if (prefersReduced || !heroSpiralSvg.getAnimations) return;
          heroSpiralSvg.getAnimations().forEach((an) => an.updatePlaybackRate(rate));
        };
        heroSpiralStage.addEventListener('mouseenter', () => emblemSpeed(3));
        heroSpiralStage.addEventListener('mouseleave', () => emblemSpeed(1));
        heroSpiralStage.addEventListener('mouseleave', () => {
            heroSpiralSvg.style.transform = 'translate(0px, 0px)';
          });
          heroSpiralStage.addEventListener('click', (e) => {
            triggerBoxShatter(e.clientX, e.clientY);
          });
        }

        /* ---------------------------------------------------------------------
           4. MARBLE CONTINUOUS SCROLL-DRAWN "THINKING THREAD"
        --------------------------------------------------------------------- */
        const threadPath = document.getElementById('thinkingThreadPath');
        const threadBead = document.getElementById('threadBead');
        let threadLen = 0;
        if (threadPath) {
          threadLen = threadPath.getTotalLength();
          threadPath.style.strokeDasharray = threadLen;
          threadPath.style.strokeDashoffset = threadLen;
        }
        function updateThread() {
          if (!threadPath || !threadLen) return;
          const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
          const pct = Math.min(1, Math.max(0, window.scrollY / maxScroll));
          threadPath.style.strokeDashoffset = threadLen * (1 - pct);
          if (threadBead) {
            const pt = threadPath.getPointAtLength(threadLen * pct);
            threadBead.setAttribute('cx', pt.x);
            threadBead.setAttribute('cy', pt.y);
          }
        }
        window.addEventListener('scroll', updateThread, { passive: true });
        updateThread();

        /* ---------------------------------------------------------------------
           5. LANDO NORRIS SCROLL-VELOCITY KINETIC MARQUEE (SPEED + SKEW)
        --------------------------------------------------------------------- */
        const marqueeRow1 = document.getElementById('marqueeRow1');
        const marqueeRow2 = document.getElementById('marqueeRow2');
        let m1 = 0, m2 = -200, prevScroll = window.scrollY, vel = 0;

        function tickMarquee() {
          const cur = window.scrollY;
          vel += ((cur - prevScroll) - vel) * 0.14;
          prevScroll = cur;

          if (!prefersReduced && marqueeRow1 && marqueeRow2) {
            const boost = Math.min(14, Math.abs(vel) * 0.35);
            const skew = Math.max(-7, Math.min(7, vel * 0.18));
            m1 -= (0.9 + boost);
            m2 += (0.75 + boost * 0.85);
            const w1 = marqueeRow1.scrollWidth / 3;
            const w2 = marqueeRow2.scrollWidth / 3;
            if (Math.abs(m1) >= w1) m1 = 0;
            if (m2 >= 0) m2 = -w2;
            marqueeRow1.style.transform = `translate3d(${m1}px, 0, 0) skewX(${skew}deg)`;
            marqueeRow2.style.transform = `translate3d(${m2}px, 0, 0) skewX(${-skew}deg)`;
          }
          requestAnimationFrame(tickMarquee);
        }
        requestAnimationFrame(tickMarquee);

        /* ---------------------------------------------------------------------
           7. LOGO STRIP: PAUSE BUTTON
        --------------------------------------------------------------------- */
        document.querySelectorAll('.wk-universe [data-pause]').forEach((button) => {
          button.addEventListener('click', () => {
            const strip = button.closest('.wk-universe'), paused = strip.dataset.paused !== 'true';
            strip.dataset.paused = paused;
            button.textContent = paused ? 'Resume motion' : 'Pause motion';
            button.setAttribute('aria-pressed', String(paused));
          });
        });

        /* ---------------------------------------------------------------------
           8. BOARDROOM DIAGNOSTIC OSCILLOSCOPE (STRICT 5-COLOR PALETTE)
        --------------------------------------------------------------------- */
        const oscCanvas = document.getElementById('oscCanvas');
        const oscCtx = oscCanvas ? oscCanvas.getContext('2d') : null;
        const rebootBtn = document.getElementById('rebootBtn');
        const oscBadge = document.getElementById('oscBadge');
        const oscTelemetry = document.getElementById('oscTelemetry');
        const diagStepLabel = document.getElementById('diagStepLabel');
        const diagText = document.getElementById('diagText');
        const diagReadout = document.getElementById('diagReadout');
        const oscLed1 = document.getElementById('oscLed1');
        const oscLed2 = document.getElementById('oscLed2');

        let oscState = 'crash';
        let oscPhase = 0;

        function resizeOsc() {
          if (!oscCanvas || !oscCanvas.parentElement) return;
          oscCanvas.width = oscCanvas.parentElement.clientWidth;
          oscCanvas.height = oscCanvas.parentElement.clientHeight;
        }
        resizeOsc();
        window.addEventListener('resize', resizeOsc);

        function drawOsc() {
          if (oscCtx && oscCanvas) {
            const w = oscCanvas.width;
            const h = oscCanvas.height;
            const mid = h / 2;
            oscCtx.clearRect(0, 0, w, h);

            // Subtle Cream ledger grid
            oscCtx.strokeStyle = 'rgba(250, 249, 243, 0.08)';
            oscCtx.lineWidth = 1;
            for (let gx = 0; gx < w; gx += 32) {
              oscCtx.beginPath(); oscCtx.moveTo(gx, 0); oscCtx.lineTo(gx, h); oscCtx.stroke();
            }
            oscCtx.beginPath(); oscCtx.moveTo(0, mid); oscCtx.lineTo(w, mid); oscCtx.stroke();

            if (!prefersReduced) oscPhase += oscState === 'crash' ? 0.24 : oscState === 'scan' ? 0.15 : 0.065;

            oscCtx.beginPath();
            oscCtx.lineWidth = 2.8;
            // Strictly Yellow (#FFD522) when crashing/scanning, Green (#7FAD3D) when stabilized
            oscCtx.strokeStyle = oscState === 'stable' ? '#7FAD3D' : '#FFD522';

            for (let x = 0; x <= w; x += 4) {
              let y = mid;
              if (oscState === 'crash') {
                y = mid + Math.sin(x * 0.09 + oscPhase) * 24 + Math.cos(x * 0.24 - oscPhase * 1.8) * 18 + Math.sin(x * 0.65 + oscPhase * 2.5) * 7;
              } else if (oscState === 'scan') {
                y = mid + Math.sin(x * 0.06 + oscPhase) * 18 * Math.cos(x * 0.014);
              } else {
                y = mid + Math.sin(x * 0.032 + oscPhase) * 25;
              }
              if (x === 0) oscCtx.moveTo(x, y);
              else oscCtx.lineTo(x, y);
            }
            oscCtx.stroke();
          }
          requestAnimationFrame(drawOsc);
        }
        requestAnimationFrame(drawOsc);

        if (rebootBtn) {
          rebootBtn.addEventListener('click', (e) => {
            if (oscState === 'scan') return;
            oscState = 'scan';
            rebootBtn.disabled = true;
            if (oscBadge) oscBadge.textContent = 'DIAGNOSING...';
            if (oscTelemetry) oscTelemetry.textContent = 'AUDITING BOARDROOM SCRIPT...';
            if (diagReadout) {
              diagReadout.classList.remove('bg-wyellow', 'stamp-slam');
              diagReadout.classList.add('bg-cream');
            }
            playPop(420, 0.09, 'sawtooth');

            const seq = [
              { label: 'DIAGNOSIS 1/3', text: 'Bypassing "It\'s just a phase" excuses and corporate noise...' },
              { label: 'DIAGNOSIS 2/3', text: 'Isolating operating bottlenecks from market distractions...' },
              { label: 'REBOOT COMPLETE — STRATEGIC PULSE', text: 'Problem identified: the way the business is being run. Calm, practical strategy engaged.', done: true }
            ];
            let i = 0;
            const timer = setInterval(() => {
              const s = seq[i];
              if (diagStepLabel) diagStepLabel.textContent = s.label;
              if (diagText) diagText.textContent = s.text;
              playPop(s.done ? 680 : 500, 0.08, 'sine');
              if (s.done) {
                clearInterval(timer);
                oscState = 'stable';
                rebootBtn.disabled = false;
                rebootBtn.textContent = '\u2713 RE-RUN DIAGNOSIS & REBOOT';
                if (oscBadge) {
                  oscBadge.textContent = 'SIGNAL: STRATEGIC PULSE';
                  oscBadge.classList.remove('bg-wyellow');
                  oscBadge.classList.add('bg-wgreen', 'text-charcoal');
                }
                if (oscTelemetry) oscTelemetry.textContent = 'CLARITY: 100% \u2022 NOISE: MINIMAL';
                if (oscLed1) oscLed1.classList.remove('animate-pulse');
                if (oscLed2) oscLed2.classList.replace('bg-wgreen/35', 'bg-wgreen');
                if (diagReadout) {
                  diagReadout.classList.add('stamp-slam');
                }
                burstShards(e.clientX, e.clientY, 22);
              }
              i++;
            }, 580);
          });
        }

        /* ---------------------------------------------------------------------
           9. CEO PORTRAIT LIVE UPLOAD (FileReader) + CHAPTER PILLS + ODOMETERS
        --------------------------------------------------------------------- */
        const ceoPortraitInput = document.getElementById('ceoPortraitInput');
        const ceoPortraitDropzone = document.getElementById('ceoPortraitDropzone');
        const ceoPortraitPreview = document.getElementById('ceoPortraitPreview');
        const ceoPortraitFallback = document.getElementById('ceoPortraitFallback');
        const resetCeoPortraitBtn = document.getElementById('resetCeoPortraitBtn');

        function handlePortraitFile(file, imgEl, fallbackEl, resetBtn) {
          if (!file || !file.type.startsWith('image/')) return;
          const reader = new FileReader();
          reader.onload = (ev) => {
            if (imgEl) {
              imgEl.src = ev.target.result;
              imgEl.classList.remove('hidden');
            }
            if (fallbackEl) fallbackEl.classList.add('hidden');
            if (resetBtn) resetBtn.classList.remove('hidden');
            playPop(620, 0.09, 'sine');
          };
          reader.readAsDataURL(file);
        }

        if (ceoPortraitInput) {
          ceoPortraitInput.addEventListener('change', (e) => {
            handlePortraitFile(e.target.files[0], ceoPortraitPreview, ceoPortraitFallback, resetCeoPortraitBtn);
          });
        }
        if (ceoPortraitDropzone) {
          ceoPortraitDropzone.addEventListener('dragover', (e) => {
            e.preventDefault();
            ceoPortraitDropzone.classList.add('bg-wyellow/30');
          });
          ceoPortraitDropzone.addEventListener('dragleave', () => {
            ceoPortraitDropzone.classList.remove('bg-wyellow/30');
          });
          ceoPortraitDropzone.addEventListener('drop', (e) => {
            e.preventDefault();
            ceoPortraitDropzone.classList.remove('bg-wyellow/30');
            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
              handlePortraitFile(e.dataTransfer.files[0], ceoPortraitPreview, ceoPortraitFallback, resetCeoPortraitBtn);
            }
          });
        }
        if (resetCeoPortraitBtn) {
          resetCeoPortraitBtn.addEventListener('click', () => {
            if (ceoPortraitInput) ceoPortraitInput.value = '';
            if (ceoPortraitPreview) { ceoPortraitPreview.src = ''; ceoPortraitPreview.classList.add('hidden'); }
            if (ceoPortraitFallback) ceoPortraitFallback.classList.remove('hidden');
            resetCeoPortraitBtn.classList.add('hidden');
          });
        }

        // CEO Chapter Pills
        const ceoChPills = document.querySelectorAll('.ceo-ch-pill');
        ceoChPills.forEach((pill) => {
          pill.addEventListener('click', () => {
            ceoChPills.forEach((p) => { p.classList.remove('bg-charcoal', 'text-cream'); p.classList.add('bg-sage', 'text-charcoal'); });
            pill.classList.remove('bg-sage', 'text-charcoal');
            pill.classList.add('bg-charcoal', 'text-cream');
            const target = document.getElementById(pill.getAttribute('data-ch'));
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
            playPop(500, 0.06, 'triangle');
          });
        });

        // Trionn Rolling Odometer Counters
        const odometerNums = document.querySelectorAll('.odometer-num');
        const odoObs = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const target = parseInt(el.getAttribute('data-target'), 10) || 0;
            if (prefersReduced) {
              el.textContent = target.toLocaleString('en-US');
              odoObs.unobserve(el);
              return;
            }
            const start = performance.now();
            const dur = 1150;
            function step(now) {
              const p = Math.max(0, Math.min(1, (now - start) / dur));
              const eased = 1 - Math.pow(1 - p, 3);
              el.textContent = Math.round(target * eased).toLocaleString('en-US');
              if (p < 1) requestAnimationFrame(step);
            }
            requestAnimationFrame(step);
            odoObs.unobserve(el);
          });
        }, { threshold: 0.4 });
        odometerNums.forEach((n) => odoObs.observe(n));

        /* ---------------------------------------------------------------------
           11. SECTORS FILTER + SCATTER & RE-ALIGN PHYSICS
        --------------------------------------------------------------------- */
        const sectorFilterBtns = document.querySelectorAll('.sector-filter-btn');
        const sectorBlocks = document.querySelectorAll('.sector-block');
        const scatterBtn = document.getElementById('scatterBtn');

        sectorFilterBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            const f = btn.getAttribute('data-sector-filter');
            sectorFilterBtns.forEach((b) => {
              b.classList.remove('bg-charcoal', 'text-cream');
              b.classList.add('bg-sage', 'text-charcoal');
            });
            btn.classList.remove('bg-sage', 'text-charcoal');
            btn.classList.add('bg-charcoal', 'text-cream');

            sectorBlocks.forEach((blk) => {
              const show = f === 'all' || blk.getAttribute('data-sector-cat') === f;
              blk.classList.toggle('hidden', !show);
              if (show) {
                blk.classList.remove('stamp-slam');
                void blk.offsetWidth;
                blk.classList.add('stamp-slam');
              }
            });
            playPop(470, 0.06, 'sine');
          });
        });

        if (scatterBtn) {
          scatterBtn.addEventListener('click', (e) => {
            const pills = document.querySelectorAll('.sector-block:not(.hidden) .sector-pill');
            burstShards(e.clientX, e.clientY, 22);
            playPop(610, 0.1, 'triangle');
            pills.forEach((pill, i) => {
              const rx = (Math.random() - 0.5) * 48;
              const ry = (Math.random() - 0.5) * 34;
              const rot = (Math.random() - 0.5) * 24;
              pill.style.transform = `translate(${rx}px, ${ry}px) rotate(${rot}deg) scale(1.06)`;
              setTimeout(() => {
                pill.style.transform = 'translate(0px, 0px) rotate(0deg) scale(1)';
              }, 400 + (i % 7) * 55);
            });
          });
        }

        /* ---------------------------------------------------------------------
           12. TRIONN INQUIRY FORM + OPTIONAL VISUAL SLOT
        --------------------------------------------------------------------- */
        // Phones open their email app. Computers often have none set up, so they get a choice that always works.
        const openEmail = (link) => {
          if (window.matchMedia('(hover: none) and (pointer: coarse)').matches) { window.location.href = link; return; }
          const url = new URL(link);
          const to = decodeURIComponent(url.pathname);
          const part = (name) => decodeURIComponent((url.search.match(new RegExp('[?&]' + name + '=([^&]*)')) || [])[1] || '');
          const subject = part('subject'), message = part('body');
          let box = document.getElementById('emailChoice');
          if (!box) {
            box = document.createElement('dialog');
            box.id = 'emailChoice';
            box.setAttribute('aria-labelledby', 'emailChoiceTitle');
            box.innerHTML = '<h2 id="emailChoiceTitle">Your email is ready</h2><p>Choose how to send it to <strong></strong></p>' +
              '<a data-way="gmail" target="_blank" rel="noopener noreferrer">Open in Gmail</a><a data-way="app">Open my email app</a>' +
              '<button data-way="copy" type="button">Copy the message</button><button data-way="close" type="button">Close</button>';
            document.body.appendChild(box);
            box.addEventListener('click', (e) => { if (e.target === box || e.target.dataset.way === 'close') box.close(); });
          }
          box.querySelector('strong').textContent = to;
          box.querySelector('[data-way="gmail"]').href = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(to) + '&su=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(message);
          box.querySelector('[data-way="app"]').href = link;
          const copy = box.querySelector('[data-way="copy"]');
          copy.textContent = 'Copy the message';
          copy.onclick = async () => {
            try {
              await navigator.clipboard.writeText('To: ' + to + '\nSubject: ' + subject + '\n\n' + message.replace(/\r/g, ''));
              copy.textContent = 'Copied! Paste it into an email';
            } catch (err) { copy.textContent = 'Could not copy. Please write to the address above'; }
          };
          if (!box.open) box.showModal();
        };
        document.addEventListener('click', (e) => {
          const link = e.target.closest && e.target.closest('a[href^="mailto:"]');
          if (!link || link.closest('#emailChoice')) return;
          e.preventDefault();
          openEmail(link.href);
        });

        const trionnInquiryForm = document.getElementById('trionnInquiryForm');
        const inqError = document.getElementById('inqError');
        const inqSuccess = document.getElementById('inqSuccess');
        const inqResetBtn = document.getElementById('inqResetBtn');
        const toastBanner = document.getElementById('toastBanner');

        if (trionnInquiryForm) {
          trionnInquiryForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('inqName').value.trim();
            const email = document.getElementById('inqEmail').value.trim();
            const brief = document.getElementById('inqBrief').value.trim();
            const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

            if (!name || !validEmail || !brief) {
              if (inqError) inqError.classList.remove('hidden');
              playPop(250, 0.1, 'sawtooth');
              return;
            }
            if (inqError) inqError.classList.add('hidden');
            const service = document.getElementById('inqService').value;
            const budget = document.getElementById('inqBudget').value;
            const body = `Name: ${name}\nEmail: ${email}\nService: ${service || 'Not selected'}\nEngagement: ${budget || 'Not selected'}\n\n${brief}`.replace(/\r?\n/g, '\r\n');
            openEmail('mailto:samrendra@wizzokraft.com?subject=' + encodeURIComponent('Wizzokraft website enquiry') + '&body=' + encodeURIComponent(body));
          if (inqSuccess) {
            inqSuccess.classList.remove('hidden');
            inqSuccess.scrollIntoView({ block: 'nearest' });
          }
          });
        }
        if (inqResetBtn && trionnInquiryForm && inqSuccess) {
          inqResetBtn.addEventListener('click', () => {
            trionnInquiryForm.reset();
            inqSuccess.classList.add('hidden');
            trionnInquiryForm.classList.remove('hidden');
          });
        }

        // Optional Visual Slot in Contact Section
        const toggleVisualSlotBtn = document.getElementById('toggleVisualSlotBtn');
        const optionalVisualBody = document.getElementById('optionalVisualBody');
        const optVisualInput = document.getElementById('optVisualInput');
        const optVisualPreview = document.getElementById('optVisualPreview');
        const optVisualFallback = document.getElementById('optVisualFallback');

        if (toggleVisualSlotBtn && optionalVisualBody) {
          toggleVisualSlotBtn.addEventListener('click', () => {
            const hidden = optionalVisualBody.classList.toggle('hidden');
            toggleVisualSlotBtn.textContent = hidden ? 'Show Slot' : 'Hide Slot';
            playPop(440, 0.05, 'sine');
          });
        }
        if (optVisualInput) {
          optVisualInput.addEventListener('change', (e) => {
            handlePortraitFile(e.target.files[0], optVisualPreview, optVisualFallback, null);
          });
        }

        /* ---------------------------------------------------------------------
           3D PERSPECTIVE TILT + MAGNETIC BUTTONS + REVEALS
        --------------------------------------------------------------------- */
        document.querySelectorAll('[data-tilt]').forEach((card) => {
          card.addEventListener('mousemove', (e) => {
            if (prefersReduced) return;
            const r = card.getBoundingClientRect();
            const x = e.clientX - r.left;
            const y = e.clientY - r.top;
            const rx = ((y / r.height) - 0.5) * -9;
            const ry = ((x / r.width) - 0.5) * 9;
            card.style.setProperty('--mx', `${x}px`);
            card.style.setProperty('--my', `${y}px`);
            card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-3px)`;
          });
          card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)';
          });
        });

        document.querySelectorAll('[data-magnetic]').forEach((btn) => {
          btn.addEventListener('mousemove', (e) => {
            if (prefersReduced) return;
            const r = btn.getBoundingClientRect();
            const dx = (e.clientX - (r.left + r.width / 2)) * 0.2;
            const dy = (e.clientY - (r.top + r.height / 2)) * 0.2;
            btn.style.transform = `translate(${dx}px, ${dy}px)`;
          });
          btn.addEventListener('mouseleave', () => {
            btn.style.transform = 'translate(0px, 0px)';
          });
        });

        // Scroll Reveals
        const revealObs = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('in-view');
              revealObs.unobserve(entry.target);
            }
          });
        }, { threshold: 0.1 });
        document.querySelectorAll('.reveal-el').forEach((el) => revealObs.observe(el));

        // Back to Top
        const backToTopBtn = document.getElementById('backToTopBtn');
        if (backToTopBtn) {
          backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            playPop(580, 0.08, 'sine');
          });
        }
      } catch (err) {
        console.error('Wizzokraft Universe runtime error:', err);
      }
    })();
  
