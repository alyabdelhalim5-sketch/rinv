/* ══════════════════════════════════════════════════════════════
   LUXURY WEDDING INVITATION — SCRIPT.JS
   Cinematic animation engine for Raghad & Mohamed
   ══════════════════════════════════════════════════════════════ */

   'use strict';

   /* ─── CONFIGURATION ────────────────────────────────────────── */
   const CONFIG = {
       // Wedding date: August 5, 2026 at 19:00 (7 PM)
       weddingDate: new Date(2026, 7, 5, 19, 0, 0),
   
       // Particle system
       particles: {
           maxCount: 80,
           sparkleCount: 25,
           heartCount: 8,
           goldenCount: 20,
       },
   
       // Floating flowers
       flowers: {
           maxCount: 18,
           spawnInterval: 2500,
           types: ['rose', 'sakura', 'petal', 'heart-mini'],
       },
   
       // Quotes rotation
       quoteInterval: 5000,
   
       // Performance
       fpsTarget: 60,
       reducedMotionQuery: '(prefers-reduced-motion: reduce)',
   };
   
   /* ─── STATE ────────────────────────────────────────────────── */
   const state = {
       envelopeOpened: false,
       mouseX: 0,
       mouseY: 0,
       scrollY: 0,
       currentQuote: 0,
       prefersReducedMotion: false,
       isVisible: true,
       animFrameId: null,
       particles: [],
       flowers: [],
       lastFlowerSpawn: 0,
       countdownValues: {},
   };
   
   /* ─── DOM REFERENCES ───────────────────────────────────────── */
   const DOM = {};
   
   function cacheDOMReferences() {
       DOM.canvas = document.getElementById('particle-canvas');
       DOM.ctx = DOM.canvas ? DOM.canvas.getContext('2d') : null;
       DOM.flowerLayer = document.getElementById('flower-layer');
       DOM.mouseGlow = document.getElementById('mouse-glow');
       DOM.envelopePage = document.getElementById('envelope-page');
       DOM.envelope = document.getElementById('envelope');
       DOM.envelopeHint = document.getElementById('envelope-hint');
       DOM.invitationMain = document.getElementById('invitation-main');
       DOM.pages = document.querySelectorAll('.page');
       DOM.revealElements = document.querySelectorAll('.reveal-text');
       DOM.flipCards = document.querySelectorAll('.flip-card');
       DOM.venueCard = document.getElementById('venue-card');
       DOM.quotes = document.querySelectorAll('.love-quote');
       DOM.finaleSection = document.getElementById('page-5');
   }
   
   /* ══════════════════════════════════════════════════════════════
      PARTICLE SYSTEM (Canvas API)
      Golden sparkles, tiny hearts, glowing particles
      ══════════════════════════════════════════════════════════════ */
   
   class Particle {
       constructor(canvas, type) {
           this.canvas = canvas;
           this.type = type; // 'sparkle', 'golden', 'heart'
           this.reset();
       }
   
       reset() {
           this.x = Math.random() * this.canvas.width;
           this.y = Math.random() * this.canvas.height;
           this.size = this.type === 'heart' ? (Math.random() * 6 + 4) : (Math.random() * 3 + 1);
           this.speedX = (Math.random() - 0.5) * 0.5;
           this.speedY = -(Math.random() * 0.8 + 0.2);
           this.opacity = Math.random() * 0.6 + 0.2;
           this.opacitySpeed = Math.random() * 0.008 + 0.003;
           this.opacityDir = 1;
           this.rotation = Math.random() * Math.PI * 2;
           this.rotationSpeed = (Math.random() - 0.5) * 0.02;
           this.life = 0;
           this.maxLife = Math.random() * 400 + 200;
   
           // Colors based on type
           if (this.type === 'sparkle') {
               const hues = [35, 40, 45, 50]; // gold range
               this.hue = hues[Math.floor(Math.random() * hues.length)];
               this.saturation = 70 + Math.random() * 20;
               this.lightness = 60 + Math.random() * 20;
           } else if (this.type === 'golden') {
               this.hue = 43;
               this.saturation = 80;
               this.lightness = 55 + Math.random() * 15;
           } else { // heart
               this.hue = 340 + Math.random() * 20;
               this.saturation = 60 + Math.random() * 20;
               this.lightness = 70 + Math.random() * 15;
           }
       }
   
       update() {
           this.x += this.speedX;
           this.y += this.speedY;
           this.rotation += this.rotationSpeed;
           this.life++;
   
           // Oscillating opacity
           this.opacity += this.opacitySpeed * this.opacityDir;
           if (this.opacity >= 0.8) this.opacityDir = -1;
           if (this.opacity <= 0.1) this.opacityDir = 1;
   
           // Reset if out of bounds or expired
           if (this.y < -20 || this.x < -20 || this.x > this.canvas.width + 20 || this.life > this.maxLife) {
               this.reset();
               this.y = this.canvas.height + 10;
           }
       }
   
       draw(ctx) {
           ctx.save();
           ctx.globalAlpha = this.opacity;
           ctx.translate(this.x, this.y);
           ctx.rotate(this.rotation);
   
           if (this.type === 'heart') {
               this.drawHeart(ctx);
           } else if (this.type === 'sparkle') {
               this.drawSparkle(ctx);
           } else {
               this.drawGolden(ctx);
           }
   
           ctx.restore();
       }
   
       drawSparkle(ctx) {
           const s = this.size;
           ctx.fillStyle = `hsla(${this.hue}, ${this.saturation}%, ${this.lightness}%, 1)`;
           // 4-pointed star
           ctx.beginPath();
           for (let i = 0; i < 4; i++) {
               const angle = (i * Math.PI) / 2;
               const outerX = Math.cos(angle) * s;
               const outerY = Math.sin(angle) * s;
               const innerAngle = angle + Math.PI / 4;
               const innerX = Math.cos(innerAngle) * (s * 0.3);
               const innerY = Math.sin(innerAngle) * (s * 0.3);
               if (i === 0) ctx.moveTo(outerX, outerY);
               else ctx.lineTo(outerX, outerY);
               ctx.lineTo(innerX, innerY);
           }
           ctx.closePath();
           ctx.fill();
   
           // Glow
           ctx.shadowBlur = 8;
           ctx.shadowColor = `hsla(${this.hue}, ${this.saturation}%, ${this.lightness}%, 0.5)`;
           ctx.fill();
       }
   
       drawGolden(ctx) {
           const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.size);
           gradient.addColorStop(0, `hsla(${this.hue}, ${this.saturation}%, ${this.lightness}%, 0.8)`);
           gradient.addColorStop(1, `hsla(${this.hue}, ${this.saturation}%, ${this.lightness}%, 0)`);
           ctx.fillStyle = gradient;
           ctx.beginPath();
           ctx.arc(0, 0, this.size, 0, Math.PI * 2);
           ctx.fill();
       }
   
       drawHeart(ctx) {
           const s = this.size;
           ctx.fillStyle = `hsla(${this.hue}, ${this.saturation}%, ${this.lightness}%, 1)`;
           ctx.beginPath();
           ctx.moveTo(0, s * 0.3);
           ctx.bezierCurveTo(-s * 0.5, -s * 0.3, -s, s * 0.1, 0, s);
           ctx.bezierCurveTo(s, s * 0.1, s * 0.5, -s * 0.3, 0, s * 0.3);
           ctx.closePath();
           ctx.fill();
   
           // Glow
           ctx.shadowBlur = 6;
           ctx.shadowColor = `hsla(${this.hue}, ${this.saturation}%, ${this.lightness}%, 0.4)`;
           ctx.fill();
       }
   }
   
   function initParticles() {
       if (!DOM.canvas || !DOM.ctx) return;
       resizeCanvas();
       createParticles();
   }
   
   function resizeCanvas() {
       DOM.canvas.width = window.innerWidth;
       DOM.canvas.height = window.innerHeight;
   }
   
   function createParticles() {
       state.particles = [];
   
       for (let i = 0; i < CONFIG.particles.sparkleCount; i++) {
           state.particles.push(new Particle(DOM.canvas, 'sparkle'));
       }
       for (let i = 0; i < CONFIG.particles.goldenCount; i++) {
           state.particles.push(new Particle(DOM.canvas, 'golden'));
       }
       for (let i = 0; i < CONFIG.particles.heartCount; i++) {
           state.particles.push(new Particle(DOM.canvas, 'heart'));
       }
   }
   
   function updateParticles() {
       if (!DOM.ctx || !state.isVisible) return;
   
       DOM.ctx.clearRect(0, 0, DOM.canvas.width, DOM.canvas.height);
   
       for (const particle of state.particles) {
           particle.update();
           particle.draw(DOM.ctx);
       }
   }
   
   /* ══════════════════════════════════════════════════════════════
      FLOATING FLOWERS SYSTEM (DOM-based)
      Roses, sakura petals, pink flowers, mini hearts
      ══════════════════════════════════════════════════════════════ */
   
   const FLOWER_SVGS = {
       rose: (color) => `
           <svg viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg">
               <g opacity="0.8">
                   <ellipse cx="15" cy="15" rx="8" ry="10" fill="${color}" transform="rotate(0 15 15)"/>
                   <ellipse cx="15" cy="15" rx="8" ry="10" fill="${color}" transform="rotate(60 15 15)" opacity="0.7"/>
                   <ellipse cx="15" cy="15" rx="8" ry="10" fill="${color}" transform="rotate(120 15 15)" opacity="0.6"/>
                   <circle cx="15" cy="15" r="3" fill="#E8CC6E" opacity="0.5"/>
               </g>
           </svg>
       `,
       sakura: (color) => `
           <svg viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg">
               <g opacity="0.75">
                   <ellipse cx="15" cy="8" rx="5" ry="8" fill="${color}" transform="rotate(0 15 15)"/>
                   <ellipse cx="15" cy="8" rx="5" ry="8" fill="${color}" transform="rotate(72 15 15)" opacity="0.8"/>
                   <ellipse cx="15" cy="8" rx="5" ry="8" fill="${color}" transform="rotate(144 15 15)" opacity="0.7"/>
                   <ellipse cx="15" cy="8" rx="5" ry="8" fill="${color}" transform="rotate(216 15 15)" opacity="0.6"/>
                   <ellipse cx="15" cy="8" rx="5" ry="8" fill="${color}" transform="rotate(288 15 15)" opacity="0.65"/>
                   <circle cx="15" cy="15" r="2.5" fill="#F7E7CE" opacity="0.4"/>
               </g>
           </svg>
       `,
       petal: (color) => `
           <svg viewBox="0 0 20 30" xmlns="http://www.w3.org/2000/svg">
               <ellipse cx="10" cy="15" rx="7" ry="13" fill="${color}" opacity="0.7"/>
               <ellipse cx="10" cy="15" rx="4" ry="10" fill="${color}" opacity="0.3" transform="rotate(15 10 15)"/>
           </svg>
       `,
       'heart-mini': (color) => `
           <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
               <path d="M12 21 C12 21 3 14 3 8.5 C3 5.5 5.5 3 8 3 C9.5 3 11 4 12 5.5 C13 4 14.5 3 16 3 C18.5 3 21 5.5 21 8.5 C21 14 12 21 12 21Z" fill="${color}" opacity="0.7"/>
           </svg>
       `,
   };
   
   const FLOWER_COLORS = [
       '#F9B6C8', '#FDD5E1', '#E8899F', '#D4A5AC',
       '#FFB7C5', '#FFC0CB', '#FFD1DC', '#F4A7B9',
       '#FABFD2', '#F8C8DC',
   ];
   
   function createFlower() {
       if (!DOM.flowerLayer || state.flowers.length >= CONFIG.flowers.maxCount) return;
   
       const typeKey = CONFIG.flowers.types[Math.floor(Math.random() * CONFIG.flowers.types.length)];
       const color = FLOWER_COLORS[Math.floor(Math.random() * FLOWER_COLORS.length)];
       const size = Math.random() * 20 + 12;
   
       const el = document.createElement('div');
       el.className = 'floating-flower';
       el.innerHTML = FLOWER_SVGS[typeKey](color);
       el.style.width = size + 'px';
       el.style.height = size + 'px';
       el.style.left = Math.random() * 100 + '%';
       el.style.top = '-40px';
       el.style.opacity = '0';
   
       DOM.flowerLayer.appendChild(el);
   
       const flower = {
           el,
           x: Math.random() * window.innerWidth,
           y: -40,
           size,
           speedY: Math.random() * 1.2 + 0.4,
           speedX: (Math.random() - 0.5) * 0.8,
           rotation: Math.random() * 360,
           rotationSpeed: (Math.random() - 0.5) * 2,
           swayAmplitude: Math.random() * 30 + 10,
           swaySpeed: Math.random() * 0.02 + 0.008,
           swayOffset: Math.random() * Math.PI * 2,
           opacity: 0,
           fadeIn: true,
           life: 0,
       };
   
       state.flowers.push(flower);
   }
   
   function updateFlowers(timestamp) {
       // Spawn new flowers
       if (timestamp - state.lastFlowerSpawn > CONFIG.flowers.spawnInterval) {
           createFlower();
           state.lastFlowerSpawn = timestamp;
       }
   
       // Update existing flowers
       for (let i = state.flowers.length - 1; i >= 0; i--) {
           const f = state.flowers[i];
           f.life++;
   
           // Movement
           f.y += f.speedY;
           f.x += f.speedX + Math.sin(f.life * f.swaySpeed + f.swayOffset) * f.swayAmplitude * 0.01;
           f.rotation += f.rotationSpeed;
   
           // Fade in
           if (f.fadeIn) {
               f.opacity = Math.min(f.opacity + 0.015, 0.8);
               if (f.opacity >= 0.8) f.fadeIn = false;
           }
   
           // Fade out when near bottom
           if (f.y > window.innerHeight - 100) {
               f.opacity = Math.max(f.opacity - 0.02, 0);
           }
   
           // Apply transform
           f.el.style.transform = `translate(${f.x}px, ${f.y}px) rotate(${f.rotation}deg)`;
           f.el.style.opacity = f.opacity;
   
           // Remove if off screen
           if (f.y > window.innerHeight + 50 || f.opacity <= 0) {
               f.el.remove();
               state.flowers.splice(i, 1);
           }
       }
   }
   
   /* ══════════════════════════════════════════════════════════════
      ENVELOPE ANIMATION
      ══════════════════════════════════════════════════════════════ */
   
   function initEnvelope() {
       if (!DOM.envelope) return;
   
       DOM.envelope.addEventListener('click', openEnvelope);
       DOM.envelope.addEventListener('keydown', (e) => {
           if (e.key === 'Enter' || e.key === ' ') {
               e.preventDefault();
               openEnvelope();
           }
       });
   }
   
   function openEnvelope() {
       if (state.envelopeOpened) return;
       state.envelopeOpened = true;
   
       // Stop float animation
       DOM.envelope.style.animation = 'none';
   
       // Add opening class for CSS animations
       DOM.envelope.classList.add('opening');
   
       // Hide hint
       if (DOM.envelopeHint) {
           DOM.envelopeHint.style.opacity = '0';
           DOM.envelopeHint.style.transition = 'opacity 0.5s ease';
       }
   
       // After envelope animation, transition to invitation
       setTimeout(() => {
           transitionToInvitation();
       }, 2500);
   }
   
   function transitionToInvitation() {
       // Fade out envelope page
       DOM.envelopePage.style.opacity = '0';
       DOM.envelopePage.style.transform = 'scale(1.15)';
       DOM.envelopePage.style.transition = 'opacity 1.5s cubic-bezier(0.22,1,0.36,1), transform 1.5s cubic-bezier(0.22,1,0.36,1)';
   
       setTimeout(() => {
           DOM.envelopePage.classList.remove('active');
           DOM.envelopePage.style.display = 'none';
   
           // Show invitation
           DOM.invitationMain.classList.remove('invitation-hidden');
           DOM.invitationMain.classList.add('invitation-visible');
   
           // Start scroll reveals
           initScrollReveal();
   
           // Start countdown
           updateCountdown();
           setInterval(updateCountdown, 1000);
   
           // Start quote rotation
           startQuoteRotation();
   
           // Scroll to top
           window.scrollTo(0, 0);
       }, 1500);
   }
   
   /* ══════════════════════════════════════════════════════════════
      COUNTDOWN TIMER
      ══════════════════════════════════════════════════════════════ */
   
   function updateCountdown() {
       const now = new Date();
       const diff = CONFIG.weddingDate - now;
   
       if (diff <= 0) {
           // Wedding day!
           setCountdownValue('months', '00');
           setCountdownValue('weeks', '00');
           setCountdownValue('days', '00');
           setCountdownValue('hours', '00');
           setCountdownValue('minutes', '00');
           setCountdownValue('seconds', '00');
           return;
       }
   
       const totalSeconds = Math.floor(diff / 1000);
       const totalMinutes = Math.floor(totalSeconds / 60);
       const totalHours = Math.floor(totalMinutes / 60);
       const totalDays = Math.floor(totalHours / 24);
   
       // Calculate months (approximate)
       const months = Math.floor(totalDays / 30);
       const remainingDaysAfterMonths = totalDays - (months * 30);
       const weeks = Math.floor(remainingDaysAfterMonths / 7);
       const days = remainingDaysAfterMonths - (weeks * 7);
       const hours = totalHours % 24;
       const minutes = totalMinutes % 60;
       const seconds = totalSeconds % 60;
   
       setCountdownValue('months', String(months).padStart(2, '0'));
       setCountdownValue('weeks', String(weeks).padStart(2, '0'));
       setCountdownValue('days', String(days).padStart(2, '0'));
       setCountdownValue('hours', String(hours).padStart(2, '0'));
       setCountdownValue('minutes', String(minutes).padStart(2, '0'));
       setCountdownValue('seconds', String(seconds).padStart(2, '0'));
   }
   
   function setCountdownValue(unit, value) {
       const card = document.querySelector(`.flip-card[data-unit="${unit}"]`);
       if (!card) return;
   
       const numEl = card.querySelector('.flip-num');
       if (!numEl) return;
   
       const oldValue = state.countdownValues[unit];
       if (oldValue !== value) {
           state.countdownValues[unit] = value;
           numEl.textContent = value;
   
           // Trigger flip animation
           card.classList.remove('flipping');
           // Force reflow
           void card.offsetWidth;
           card.classList.add('flipping');
   
           setTimeout(() => card.classList.remove('flipping'), 600);
       }
   }
   
   /* ══════════════════════════════════════════════════════════════
      SCROLL REVEAL (Intersection Observer)
      ══════════════════════════════════════════════════════════════ */
   
   function initScrollReveal() {
       const observerOptions = {
           root: null,
           rootMargin: '0px 0px -80px 0px',
           threshold: 0.1,
       };
   
       const observer = new IntersectionObserver((entries) => {
           entries.forEach((entry) => {
               if (entry.isIntersecting) {
                   entry.target.classList.add('reveal-visible');
   
                   // Special handling for finale
                   if (entry.target.closest('#page-5')) {
                       document.getElementById('page-5')?.classList.add('in-view');
                   }
               }
           });
       }, observerOptions);
   
       // Re-query after invitation is shown
       document.querySelectorAll('.reveal-text').forEach((el) => {
           observer.observe(el);
       });
   }
   
   /* ══════════════════════════════════════════════════════════════
      PARALLAX & MOUSE EFFECTS
      ══════════════════════════════════════════════════════════════ */
   
   function initMouseEffects() {
       document.addEventListener('mousemove', (e) => {
           state.mouseX = e.clientX;
           state.mouseY = e.clientY;
   
           // Mouse glow
           if (DOM.mouseGlow) {
               DOM.mouseGlow.style.left = e.clientX + 'px';
               DOM.mouseGlow.style.top = e.clientY + 'px';
           }
       });
   }
   
   function initVenueCardTilt() {
       const card = DOM.venueCard;
       if (!card) return;
   
       card.addEventListener('mousemove', (e) => {
           const rect = card.getBoundingClientRect();
           const x = e.clientX - rect.left;
           const y = e.clientY - rect.top;
           const centerX = rect.width / 2;
           const centerY = rect.height / 2;
           const rotateX = ((y - centerY) / centerY) * -5;
           const rotateY = ((x - centerX) / centerX) * 5;
   
           card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
       });
   
       card.addEventListener('mouseleave', () => {
           card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
           card.style.transition = 'transform 0.6s cubic-bezier(0.22,1,0.36,1)';
       });
   
       card.addEventListener('mouseenter', () => {
           card.style.transition = 'none';
       });
   }
   
   /* ══════════════════════════════════════════════════════════════
      QUOTE ROTATION
      ══════════════════════════════════════════════════════════════ */
   
   function startQuoteRotation() {
       if (DOM.quotes.length === 0) return;
   
       setInterval(() => {
           DOM.quotes[state.currentQuote]?.classList.remove('active');
           state.currentQuote = (state.currentQuote + 1) % DOM.quotes.length;
           DOM.quotes[state.currentQuote]?.classList.add('active');
       }, CONFIG.quoteInterval);
   }
   
   /* ══════════════════════════════════════════════════════════════
      ANIMATION LOOP (requestAnimationFrame)
      ══════════════════════════════════════════════════════════════ */
   
   function animationLoop(timestamp) {
       if (state.prefersReducedMotion) return;
   
       updateParticles();
       updateFlowers(timestamp);
   
       state.animFrameId = requestAnimationFrame(animationLoop);
   }
   
   /* ══════════════════════════════════════════════════════════════
      VISIBILITY & PERFORMANCE
      ══════════════════════════════════════════════════════════════ */
   
   function initVisibilityHandler() {
       document.addEventListener('visibilitychange', () => {
           state.isVisible = !document.hidden;
   
           if (state.isVisible && !state.animFrameId) {
               state.animFrameId = requestAnimationFrame(animationLoop);
           } else if (!state.isVisible && state.animFrameId) {
               cancelAnimationFrame(state.animFrameId);
               state.animFrameId = null;
           }
       });
   }
   
   function initResizeHandler() {
       let resizeTimer;
       window.addEventListener('resize', () => {
           clearTimeout(resizeTimer);
           resizeTimer = setTimeout(() => {
               resizeCanvas();
           }, 200);
       });
   }
   
   /* ══════════════════════════════════════════════════════════════
      REDUCED MOTION CHECK
      ══════════════════════════════════════════════════════════════ */
   
   function checkReducedMotion() {
       const mq = window.matchMedia(CONFIG.reducedMotionQuery);
       state.prefersReducedMotion = mq.matches;
   
       mq.addEventListener('change', (e) => {
           state.prefersReducedMotion = e.matches;
           if (e.matches) {
               cancelAnimationFrame(state.animFrameId);
               state.animFrameId = null;
               // Clear canvas
               if (DOM.ctx) {
                   DOM.ctx.clearRect(0, 0, DOM.canvas.width, DOM.canvas.height);
               }
               // Remove flowers
               state.flowers.forEach((f) => f.el.remove());
               state.flowers = [];
           } else {
               state.animFrameId = requestAnimationFrame(animationLoop);
           }
       });
   }
   
   /* ══════════════════════════════════════════════════════════════
      INITIALIZATION
      ══════════════════════════════════════════════════════════════ */
   
   function init() {
       cacheDOMReferences();
       checkReducedMotion();
   
       if (!state.prefersReducedMotion) {
           initParticles();
           initMouseEffects();
           initVisibilityHandler();
           initResizeHandler();
           state.animFrameId = requestAnimationFrame(animationLoop);
       }
   
       initEnvelope();
       initVenueCardTilt();
   }
   
   // Launch when DOM is ready
   if (document.readyState === 'loading') {
       document.addEventListener('DOMContentLoaded', init);
   } else {
       init();
   }
   