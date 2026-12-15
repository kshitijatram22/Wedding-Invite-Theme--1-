/* ==========================================================================
   AARAV & MEERA — INTERACTIVE WEDDING INVITATION SCRIPT
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. CINEMATIC 3D BOOK OPENING & SKIP INTRO
     ------------------------------------------------------------------------ */
  const openingOverlay = document.getElementById('opening-cover');
  const invitationBook = document.getElementById('invitationBook');
  const skipIntroBtn = document.getElementById('skipIntroBtn');
  let introDismissed = false;

  function dismissIntro(immediate) {
    if (introDismissed || !openingOverlay) return;
    introDismissed = true;

    if (immediate || prefersReducedMotion) {
      openingOverlay.classList.add('is-dismissed');
      document.body.classList.remove('intro-locked');
      revealVisibleOnScreen();
      return;
    }

    openingOverlay.classList.add('is-opening');
    window.setTimeout(() => {
      openingOverlay.classList.add('is-dismissed');
      document.body.classList.remove('intro-locked');
      revealVisibleOnScreen();
    }, 1250);
  }

  if (invitationBook) {
    invitationBook.addEventListener('click', () => dismissIntro(false));
    invitationBook.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        dismissIntro(false);
      }
    });
  }

  if (skipIntroBtn) {
    skipIntroBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      dismissIntro(true);
    });
  }

  /* ------------------------------------------------------------------------
     2. AMBIENT FLOATING PETALS & GOLD PARTICLES
     ------------------------------------------------------------------------ */
  const particlesContainer = document.getElementById('ambientParticles');

  function initAmbientParticles() {
    if (!particlesContainer || prefersReducedMotion) return;
    const count = window.innerWidth < 768 ? 12 : 20;

    for (let i = 0; i < count; i += 1) {
      const wrapper = document.createElement('span');
      wrapper.className = 'petal-particle';

      const isGold = i % 3 === 0;
      const shape = document.createElement('span');
      shape.className = isGold ? 'gold-spark' : 'petal-shape';

      const size = isGold ? 4 + (i % 4) : 9 + (i % 6);
      const left = (i * (100 / count) + Math.random() * 6) % 98;
      const duration = 11 + Math.random() * 9;
      const delay = -Math.random() * 14;
      const drift = (Math.random() * 90 - 45).toFixed(0);
      const spin = (180 + Math.random() * 220).toFixed(0);

      wrapper.style.left = `${left.toFixed(2)}%`;
      wrapper.style.setProperty('--size', `${size}px`);
      wrapper.style.setProperty('--fall-duration', `${duration.toFixed(1)}s`);
      wrapper.style.setProperty('--fall-delay', `${delay.toFixed(1)}s`);
      wrapper.style.setProperty('--drift-x', `${drift}px`);
      wrapper.style.setProperty('--spin', `${spin}deg`);

      wrapper.appendChild(shape);
      particlesContainer.appendChild(wrapper);
    }
  }

  initAmbientParticles();

  /* ------------------------------------------------------------------------
     3. STICKY TOPBAR & VENUE PARALLAX
     ------------------------------------------------------------------------ */
  const topbar = document.getElementById('editorialTopbar');
  const heroSection = document.getElementById('hero');
  const venueParallaxImg = document.querySelector('.venue-parallax-img');
  let scrollTicking = false;

  function handleScrollEffects() {
    const scrollY = window.scrollY || window.pageYOffset;

    if (topbar && heroSection) {
      const threshold = heroSection.offsetHeight * 0.55;
      topbar.classList.toggle('is-visible', scrollY > threshold);
    }

    if (venueParallaxImg && !prefersReducedMotion) {
      const rect = venueParallaxImg.parentElement.getBoundingClientRect();
      const viewportH = window.innerHeight;
      if (rect.bottom > 0 && rect.top < viewportH) {
        const progress = (rect.top / viewportH) - 0.5;
        const offset = Math.max(-24, Math.min(24, progress * -32));
        venueParallaxImg.style.setProperty('--parallax-y', `${offset.toFixed(1)}px`);
      }
    }

    scrollTicking = false;
  }

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(handleScrollEffects);
      scrollTicking = true;
    }
  }, { passive: true });

  /* ------------------------------------------------------------------------
     4. SCROLL-TRIGGERED SECTION REVEALS
     ------------------------------------------------------------------------ */
  const revealItems = Array.from(document.querySelectorAll('.reveal-item'));

  function revealVisibleOnScreen() {
    const vh = window.innerHeight || 800;
    revealItems.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.94) {
        el.classList.add('is-visible');
      }
    });
  }

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );

    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     5. INTERACTIVE PULLABLE TASSEL DATE REVEAL
     ------------------------------------------------------------------------ */
  const tasselStage = document.getElementById('tasselStage');
  const tasselHandle = document.getElementById('tasselHandle');
  const tasselCord = document.getElementById('tasselCord');
  const tasselLabel = document.getElementById('tasselLabel');
  const tapRevealBtn = document.getElementById('tapRevealBtn');
  const pullPromptHeading = document.getElementById('pullPromptHeading');
  const pullPromptSubtitle = document.getElementById('pullPromptSubtitle');

  let dateRevealed = false;
  let isDragging = false;
  let dragStartY = 0;
  let currentPull = 0;
  const baseCordHeight = 76;
  const pullThreshold = 52;
  const maxPull = 95;

  function unveilDateScroll() {
    if (dateRevealed || !tasselStage) return;
    dateRevealed = true;
    tasselStage.classList.add('is-revealed');
    if (tasselCord) tasselCord.style.height = `${baseCordHeight}px`;
    if (tasselHandle) tasselHandle.style.transform = '';
    if (tasselLabel) tasselLabel.textContent = 'Date Unveiled';
    if (pullPromptHeading) pullPromptHeading.textContent = 'Save the Evening';
    if (pullPromptSubtitle) pullPromptSubtitle.textContent = 'Our Sacred Muhurat Has Been Unveiled';
  }

  if (tasselHandle) {
    tasselHandle.addEventListener('pointerdown', (e) => {
      if (dateRevealed) return;
      isDragging = true;
      dragStartY = e.clientY;
      currentPull = 0;
      tasselHandle.classList.add('is-dragging');
      tasselHandle.setPointerCapture(e.pointerId);
    });

    tasselHandle.addEventListener('pointermove', (e) => {
      if (!isDragging || dateRevealed) return;
      const delta = Math.max(0, Math.min(maxPull, e.clientY - dragStartY));
      currentPull = delta;
      if (tasselCord) {
        tasselCord.style.height = `${baseCordHeight + delta}px`;
      }
      if (tasselLabel) {
        tasselLabel.textContent = delta >= pullThreshold ? 'Release to Unfold' : 'Keep Pulling';
      }
    });

    const endDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      tasselHandle.classList.remove('is-dragging');

      if (currentPull >= pullThreshold) {
        unveilDateScroll();
      } else {
        if (tasselCord) tasselCord.style.height = `${baseCordHeight}px`;
        if (tasselLabel && !dateRevealed) tasselLabel.textContent = 'Pull Down';
      }
      currentPull = 0;
    };

    tasselHandle.addEventListener('pointerup', endDrag);
    tasselHandle.addEventListener('pointercancel', endDrag);
    tasselHandle.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        unveilDateScroll();
      }
    });
  }

  if (tapRevealBtn) {
    tapRevealBtn.addEventListener('click', unveilDateScroll);
  }

  /* ------------------------------------------------------------------------
     6. LIVE WEDDING COUNTDOWN (20 Feb 2027, 7:30 PM IST)
     ------------------------------------------------------------------------ */
  const targetTimestamp = new Date('2027-02-20T19:30:00+05:30').getTime();
  const cdDays = document.getElementById('cdDays');
  const cdHours = document.getElementById('cdHours');
  const cdMinutes = document.getElementById('cdMinutes');
  const cdSeconds = document.getElementById('cdSeconds');
  const countdownGrid = document.getElementById('countdownGrid');
  const countdownCelebration = document.getElementById('countdownCelebration');

  const prevValues = { d: '', h: '', m: '', s: '' };

  function updateDigit(el, value, key) {
    if (!el) return;
    const formatted = String(value).padStart(2, '0');
    if (prevValues[key] !== formatted) {
      prevValues[key] = formatted;
      el.textContent = formatted;
      if (!prefersReducedMotion) {
        el.classList.add('is-ticking');
        window.setTimeout(() => el.classList.remove('is-ticking'), 220);
      }
    }
  }

  function tickCountdown() {
    const now = Date.now();
    const diff = targetTimestamp - now;

    if (diff <= 0) {
      if (countdownGrid) countdownGrid.hidden = true;
      if (countdownCelebration) countdownCelebration.hidden = false;
      return false;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    updateDigit(cdDays, days, 'd');
    updateDigit(cdHours, hours, 'h');
    updateDigit(cdMinutes, minutes, 'm');
    updateDigit(cdSeconds, seconds, 's');
    return true;
  }

  if (tickCountdown()) {
    const timer = window.setInterval(() => {
      if (!tickCountdown()) {
        window.clearInterval(timer);
      }
    }, 1000);
  }

  /* ------------------------------------------------------------------------
     7. ADD TO CALENDAR (.ICS GENERATION)
     ------------------------------------------------------------------------ */
  const saveCalendarBtn = document.getElementById('saveCalendarBtn');
  const calendarStatus = document.getElementById('calendarStatus');

  function downloadWeddingIcs() {
    // 20 Feb 2027 19:30 IST -> 14:00 UTC; 22:00 IST -> 16:30 UTC
    const nowStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    const icsLines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Aarav and Meera Wedding//Royal Rajasthani Invitation//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:aarav-meera-wedding-20270220@aaravkimeera.local',
      `DTSTAMP:${nowStamp}`,
      'DTSTART:20270220T140000Z',
      'DTEND:20270220T163000Z',
      'SUMMARY:Aarav & Meera Wedding',
      'LOCATION:The Royal Orchid Palace\\, Tonk Road\\, Jaipur\\, Rajasthan - 302018',
      'DESCRIPTION:Two hearts\\, one beautiful journey. Join us for the Traditional Hindu Wedding Ceremony of Aarav Rajesh Sharma & Meera Anil Deshmukh (7:30 PM - 10:00 PM IST). #AaravKiMeera',
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR'
    ];

    const blob = new Blob([icsLines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Aarav-and-Meera-Wedding.ics';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);

    if (calendarStatus) {
      calendarStatus.textContent = 'Calendar file (Aarav-and-Meera-Wedding.ics) downloaded!';
    }
  }

  if (saveCalendarBtn) {
    saveCalendarBtn.addEventListener('click', downloadWeddingIcs);
  }

  /* ------------------------------------------------------------------------
     8. WEDDING FUNCTIONS CAROUSEL / TABS / ARROWS
     ------------------------------------------------------------------------ */
  const eventViewport = document.querySelector('.events-carousel-viewport');
  const eventCards = Array.from(document.querySelectorAll('.event-card'));
  const eventTabs = Array.from(document.querySelectorAll('.event-tab'));
  const eventDots = Array.from(document.querySelectorAll('.event-dot'));
  const prevEventBtn = document.getElementById('prevEventBtn');
  const nextEventBtn = document.getElementById('nextEventBtn');
  let activeEventIndex = 0;

  function setActiveEvent(index, shouldScroll) {
    const clamped = (index + eventCards.length) % eventCards.length;
    activeEventIndex = clamped;

    eventCards.forEach((card, i) => card.classList.toggle('is-active', i === clamped));
    eventTabs.forEach((tab, i) => {
      const active = i === clamped;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    eventDots.forEach((dot, i) => dot.classList.toggle('is-active', i === clamped));

    if (shouldScroll && eventViewport && eventCards[clamped] && window.innerWidth < 1024) {
      const card = eventCards[clamped];
      const left = card.offsetLeft - (eventViewport.clientWidth - card.clientWidth) / 2;
      eventViewport.scrollTo({
        left: Math.max(0, left),
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    }
  }

  eventTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const idx = Number(tab.dataset.eventIndex);
      setActiveEvent(idx, true);
    });
  });

  eventDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = Number(dot.dataset.eventIndex);
      setActiveEvent(idx, true);
    });
  });

  eventCards.forEach((card) => {
    card.addEventListener('click', () => {
      const idx = Number(card.dataset.index);
      setActiveEvent(idx, false);
    });
  });

  if (prevEventBtn) {
    prevEventBtn.addEventListener('click', () => setActiveEvent(activeEventIndex - 1, true));
  }

  if (nextEventBtn) {
    nextEventBtn.addEventListener('click', () => setActiveEvent(activeEventIndex + 1, true));
  }

  if (eventViewport) {
    let scrollDebounce;
    eventViewport.addEventListener('scroll', () => {
      if (window.innerWidth >= 1024) return;
      window.clearTimeout(scrollDebounce);
      scrollDebounce = window.setTimeout(() => {
        const viewportCenter = eventViewport.scrollLeft + eventViewport.clientWidth / 2;
        let closestIdx = 0;
        let closestDist = Infinity;
        eventCards.forEach((card, idx) => {
          const cardCenter = card.offsetLeft + card.clientWidth / 2;
          const dist = Math.abs(viewportCenter - cardCenter);
          if (dist < closestDist) {
            closestDist = dist;
            closestIdx = idx;
          }
        });
        setActiveEvent(closestIdx, false);
      }, 90);
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     9. PHOTO GALLERY & FULLSCREEN LIGHTBOX
     ------------------------------------------------------------------------ */
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
  const lightbox = document.getElementById('photoLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTag = document.getElementById('lightboxTag');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const lightboxStage = document.getElementById('lightboxStage');

  let currentLightboxIndex = 0;
  let lastFocusedTrigger = null;

  const galleryData = galleryItems.map((item) => {
    const img = item.querySelector('img');
    const tag = item.querySelector('.caption-tag');
    const title = item.querySelector('.caption-title');
    return {
      src: img ? img.getAttribute('src') : '',
      alt: img ? img.getAttribute('alt') : '',
      tag: tag ? tag.textContent.trim() : '',
      title: title ? title.textContent.trim() : ''
    };
  });

  function renderLightboxSlide(index) {
    if (!galleryData.length || !lightboxImg) return;
    currentLightboxIndex = (index + galleryData.length) % galleryData.length;
    const item = galleryData[currentLightboxIndex];

    lightboxImg.style.opacity = '0.25';
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    if (lightboxTag) lightboxTag.textContent = item.tag;
    if (lightboxCaption) lightboxCaption.textContent = item.title;
    if (lightboxCounter) lightboxCounter.textContent = `${currentLightboxIndex + 1} / ${galleryData.length}`;

    window.requestAnimationFrame(() => {
      lightboxImg.style.opacity = '1';
    });
  }

  function openLightbox(index, triggerEl) {
    if (!lightbox) return;
    lastFocusedTrigger = triggerEl || document.activeElement;
    renderLightboxSlide(index);
    lightbox.hidden = false;
    document.body.classList.add('lightbox-open');
    window.requestAnimationFrame(() => lightbox.classList.add('is-open'));
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    document.body.classList.remove('lightbox-open');
    window.setTimeout(() => {
      lightbox.hidden = true;
      if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
        lastFocusedTrigger.focus();
      }
    }, 240);
  }

  galleryItems.forEach((item, index) => {
    const btn = item.querySelector('.gallery-trigger');
    if (btn) {
      btn.addEventListener('click', () => openLightbox(index, btn));
    }
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', () => renderLightboxSlide(currentLightboxIndex - 1));
  if (lightboxNext) lightboxNext.addEventListener('click', () => renderLightboxSlide(currentLightboxIndex + 1));

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') renderLightboxSlide(currentLightboxIndex - 1);
    if (e.key === 'ArrowRight') renderLightboxSlide(currentLightboxIndex + 1);
  });

  if (lightboxStage) {
    let touchStartX = 0;
    lightboxStage.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    lightboxStage.addEventListener('touchend', (e) => {
      const diff = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(diff) > 45) {
        renderLightboxSlide(diff > 0 ? currentLightboxIndex - 1 : currentLightboxIndex + 1);
      }
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     10. RSVP FORM VALIDATION, HONEST DEMO PREVIEW & WHATSAPP LINK
     ------------------------------------------------------------------------ */
  const rsvpForm = document.getElementById('rsvpForm');
  const rsvpConfirmation = document.getElementById('rsvpConfirmation');
  const confirmationHeading = document.getElementById('confirmationHeading');
  const confirmationSummary = document.getElementById('confirmationSummary');
  const whatsappRsvpBtn = document.getElementById('whatsappRsvpBtn');
  const whatsappConfirmedBtn = document.getElementById('whatsappConfirmedBtn');
  const editRsvpBtn = document.getElementById('editRsvpBtn');

  const guestNameInput = document.getElementById('guestName');
  const guestPhoneInput = document.getElementById('guestPhone');
  const guestCountSelect = document.getElementById('guestCount');
  const dietarySelect = document.getElementById('dietaryPref');
  const guestMessageInput = document.getElementById('guestMessage');

  function buildWhatsappUrl() {
    const name = guestNameInput ? guestNameInput.value.trim() : '';
    const count = guestCountSelect ? guestCountSelect.value : '';
    const attendingEl = rsvpForm ? rsvpForm.querySelector('input[name="attending"]:checked') : null;
    const attending = attendingEl ? attendingEl.value : '';
    const diet = dietarySelect ? dietarySelect.value : 'Vegetarian';
    const msg = guestMessageInput ? guestMessageInput.value.trim() : '';

    let text = "Namaste Rohan! Reaching out regarding Aarav & Meera's Wedding (20 February 2027).";
    if (name) {
      text = `Namaste Rohan! This is ${name}. `;
      if (attending) {
        text += attending === 'Yes'
          ? `We joyfully accept the invitation (${count || '1'} guest(s), Dietary: ${diet}). `
          : 'Regretfully, we will not be able to attend. Sending our warm blessings! ';
      }
      if (msg) text += `Note: ${msg}`;
    }

    return `https://wa.me/919876543210?text=${encodeURIComponent(text)}`;
  }

  function syncWhatsappLink() {
    if (whatsappRsvpBtn) {
      whatsappRsvpBtn.href = buildWhatsappUrl();
    }
  }

  if (rsvpForm) {
    rsvpForm.addEventListener('input', syncWhatsappLink);
    rsvpForm.addEventListener('change', syncWhatsappLink);

    rsvpForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameErr = document.getElementById('guestNameError');
      const phoneErr = document.getElementById('guestPhoneError');
      const countErr = document.getElementById('guestCountError');
      const attendErr = document.getElementById('attendingError');

      if (nameErr) nameErr.textContent = '';
      if (phoneErr) phoneErr.textContent = '';
      if (countErr) countErr.textContent = '';
      if (attendErr) attendErr.textContent = '';

      let valid = true;
      const nameVal = guestNameInput ? guestNameInput.value.trim() : '';
      const phoneVal = guestPhoneInput ? guestPhoneInput.value.trim() : '';
      const digitsOnly = phoneVal.replace(/\D/g, '');
      const countVal = guestCountSelect ? guestCountSelect.value : '';
      const attendingEl = rsvpForm.querySelector('input[name="attending"]:checked');

      if (nameVal.length < 2) {
        if (nameErr) nameErr.textContent = 'Please enter your full name.';
        valid = false;
      }

      if (digitsOnly.length < 10 || digitsOnly.length > 15) {
        if (phoneErr) phoneErr.textContent = 'Please enter a valid 10-digit phone number.';
        valid = false;
      }

      if (!countVal) {
        if (countErr) countErr.textContent = 'Please select the number of guests.';
        valid = false;
      }

      if (!attendingEl) {
        if (attendErr) attendErr.textContent = 'Please let us know if you will be able to attend.';
        valid = false;
      }

      if (!valid) return;

      const attendingText = attendingEl.value === 'Yes'
        ? `Joyfully attending (${countVal} guest${countVal === '1' ? '' : 's'}, ${dietarySelect ? dietarySelect.value : 'Vegetarian'})`
        : 'Regretfully unable to attend';

      if (confirmationHeading) {
        confirmationHeading.textContent = `Thank You, ${nameVal}!`;
      }
      if (confirmationSummary) {
        confirmationSummary.textContent = `Recorded locally in your browser: ${attendingText}.`;
      }
      if (whatsappConfirmedBtn) {
        whatsappConfirmedBtn.href = buildWhatsappUrl();
      }

      rsvpForm.hidden = true;
      if (rsvpConfirmation) rsvpConfirmation.hidden = false;
    });
  }

  if (editRsvpBtn) {
    editRsvpBtn.addEventListener('click', () => {
      if (rsvpConfirmation) rsvpConfirmation.hidden = true;
      if (rsvpForm) rsvpForm.hidden = false;
    });
  }

  /* ------------------------------------------------------------------------
     11. BACKGROUND MUSIC TOGGLE (NO AUTOPLAY, GRACEFUL UNAVAILABLE AUDIO)
     ------------------------------------------------------------------------ */
  const bgMusic = document.getElementById('bgMusic');
  const musicToggleBtn = document.getElementById('musicToggleBtn');
  const musicBtnText = document.getElementById('musicBtnText');
  const musicToast = document.getElementById('musicToast');
  let toastTimeout = null;

  function showMusicToast(message) {
    if (!musicToast) return;
    musicToast.textContent = message;
    musicToast.hidden = false;
    window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => {
      musicToast.hidden = true;
    }, 4500);
  }

  function updateMusicUI(isPlaying) {
    if (!musicToggleBtn || !musicBtnText) return;
    musicToggleBtn.classList.toggle('is-playing', isPlaying);
    musicToggleBtn.setAttribute('aria-pressed', String(isPlaying));
    const title = (bgMusic && bgMusic.dataset.trackTitle) || 'Kesariya';
    musicBtnText.textContent = isPlaying ? `Pause · ${title}` : `Play · ${title}`;
  }

  if (musicToggleBtn && bgMusic) {
    musicToggleBtn.addEventListener('click', async () => {
      const configuredSrc = (bgMusic.dataset.trackSrc || '').trim();

      if (!configuredSrc && !bgMusic.getAttribute('src')) {
        updateMusicUI(false);
        showMusicToast('Audio track "Kesariya" is not bundled. Supply a licensed audio file in assets/music/ and set data-track-src to enable playback.');
        return;
      }

      if (!bgMusic.getAttribute('src') && configuredSrc) {
        bgMusic.setAttribute('src', configuredSrc);
      }

      if (bgMusic.paused) {
        try {
          await bgMusic.play();
          updateMusicUI(true);
        } catch (err) {
          updateMusicUI(false);
          showMusicToast('Unable to play the audio track right now. Please verify the audio file path in assets/music/.');
        }
      } else {
        bgMusic.pause();
        updateMusicUI(false);
      }
    });

    bgMusic.addEventListener('error', () => {
      updateMusicUI(false);
      showMusicToast('Background music file could not be loaded. Please check assets/music/.');
    });
  }

  /* ------------------------------------------------------------------------
     12. BACK TO TOP
     ------------------------------------------------------------------------ */
  const backToTopBtn = document.getElementById('backToTopBtn');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }
})();
