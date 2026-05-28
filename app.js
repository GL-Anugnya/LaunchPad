/**
  LaunchPad Immersive Storytelling Platform
  Core Interaction Layer
  Handles Scroll reveals, custom tab transitions, carousel slides, and vertical rocket parallax.
*/

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // --- 1. GLOBAL SCROLL PROGRESS & NAVBAR SCROLLED STATE ---
  const navbar = document.getElementById('navbar');
  const progressBar = document.getElementById('progressBar');
  
  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = (scrollTop / docHeight) * 100;
    
    // Update scroll progress bar
    if (progressBar) {
      progressBar.style.width = `${scrollPercent}%`;
    }
    
    // Toggle scrolled state on navbar
    if (scrollTop > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // --- 2. SMOOTH SCROLL NAV ACTIVE LINK TRACKING & CLICKS ---
  const sections = document.querySelectorAll('section');
  const navItems = document.querySelectorAll('.navbar-links li');
  const navLinks = document.querySelectorAll('.navbar-links a, .navbar-cta, .hero-scroll-btn');

  // Handle smooth click navigation
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId.startsWith('#')) {
        e.preventDefault();
        const targetSection = document.querySelector(targetId);
        if (targetSection) {
          targetSection.scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  });

  // Track active section as page scrolls
  const navActiveObserverOptions = {
    root: null,
    rootMargin: '-30% 0px -60% 0px', // Trigger near center-top of viewport
    threshold: 0
  };

  const navActiveObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        
        // Remove active from all nav items
        navItems.forEach(item => item.classList.remove('active'));
        
        // Find matching navigation item
        const activeLink = document.querySelector(`.navbar-links a[href="#${id}"]`);
        if (activeLink) {
          activeLink.parentElement.classList.add('active');
        }
      }
    });
  }, navActiveObserverOptions);

  sections.forEach(section => {
    navActiveObserver.observe(section);
  });

  // --- 3. SCROLL-TRIGGERED REVEAL ANIMATIONS (IntersectionObserver) ---
  const revealElements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right, .reveal-scale');
  
  const revealObserverOptions = {
    root: null,
    rootMargin: '0px 0px -15% 0px', // Reveal slightly before element enters fully
    threshold: 0.1
  };

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        // Once revealed, no need to keep observing
        revealObserver.unobserve(entry.target);
      }
    });
  }, revealObserverOptions);

  revealElements.forEach(el => {
    revealObserver.observe(el);
  });

  const pivotSection = document.getElementById('pivot');
  const pivotTyping = document.querySelector('.typing-text');

  if (pivotSection && pivotTyping) {
    const pivotTypingObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          pivotTyping.classList.add('animate');
          observer.unobserve(entry.target);
        }
      });
    }, {
      root: null,
      rootMargin: '0px 0px -30% 0px',
      threshold: 0
    });

    pivotTypingObserver.observe(pivotSection);
  }

  // --- 4. INTERACTIVE TAB-SWITCHING SHOWCASE (Section 6) ---
  const tabButtons = document.querySelectorAll('.solution-tab-btn');
  const panels = document.querySelectorAll('.solution-panel');

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-tab');
      
      // Update active state of tab buttons
      tabButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      // Smoothly transition panel content
      panels.forEach(panel => {
        panel.classList.remove('active');
        if (panel.getAttribute('id') === `panel-${targetTab}`) {
          // Add small delay to allow outgoing panel to fade out first
          setTimeout(() => {
            panel.classList.add('active');
          }, 150);
        }
      });
    });
  });

  // --- 5. FULL-SCREEN IMMERSIVE STORYTELLING SLIDER/CAROUSEL (Section 8) ---
  const sliderContainer = document.getElementById('sliderContainer');
  const slides = document.querySelectorAll('.slide');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const sliderDots = document.querySelectorAll('.slider-dot');
  
  let currentSlideIndex = 0;
  const totalSlides = slides.length;
  
  function updateSlider() {
    // Translate the slide container
    if (sliderContainer) {
      sliderContainer.style.transform = `translateX(-${currentSlideIndex * 33.333}%)`;
    }
    
    // Update dots
    sliderDots.forEach((dot, idx) => {
      if (idx === currentSlideIndex) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });
  }
  
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      currentSlideIndex = (currentSlideIndex + 1) % totalSlides;
      updateSlider();
    });
  }
  
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      currentSlideIndex = (currentSlideIndex - 1 + totalSlides) % totalSlides;
      updateSlider();
    });
  }
  
  sliderDots.forEach(dot => {
    dot.addEventListener('click', () => {
      currentSlideIndex = parseInt(dot.getAttribute('data-index'), 10);
      updateSlider();
    });
  });

  let isDragging = false;
  let dragStartX = 0;
  let dragDeltaX = 0;

  function applyDragTransform() {
    const slideWidth = sliderContainer.offsetWidth / totalSlides;
    const baseTranslate = -currentSlideIndex * slideWidth;
    sliderContainer.style.transform = `translateX(${baseTranslate + dragDeltaX}px)`;
  }

  function handlePointerDown(event) {
    isDragging = true;
    dragStartX = event.clientX;
    dragDeltaX = 0;
    sliderContainer.style.transition = 'none';
    sliderContainer.setPointerCapture(event.pointerId);
    sliderContainer.style.cursor = 'grabbing';
    clearInterval(autoplayTimer);
  }

  function handlePointerMove(event) {
    if (!isDragging) return;
    dragDeltaX = event.clientX - dragStartX;
    applyDragTransform();
  }

  function handlePointerUp() {
    if (!isDragging) return;
    const threshold = sliderContainer.offsetWidth * 0.12;
    if (dragDeltaX <= -threshold) {
      currentSlideIndex = (currentSlideIndex + 1) % totalSlides;
    } else if (dragDeltaX >= threshold) {
      currentSlideIndex = (currentSlideIndex - 1 + totalSlides) % totalSlides;
    }
    sliderContainer.style.transition = 'transform 1s cubic-bezier(0.25, 1, 0.5, 1)';
    updateSlider();
    isDragging = false;
    dragDeltaX = 0;
    sliderContainer.style.cursor = 'grab';
  }

  if (sliderContainer) {
    sliderContainer.addEventListener('pointerdown', handlePointerDown);
    sliderContainer.addEventListener('pointermove', handlePointerMove);
    sliderContainer.addEventListener('pointerup', handlePointerUp);
    sliderContainer.addEventListener('pointercancel', handlePointerUp);
    sliderContainer.addEventListener('pointerleave', handlePointerUp);
  }

  // Auto-play the slider every 10 seconds for premium cinematic flow
  let autoplayTimer = setInterval(() => {
    currentSlideIndex = (currentSlideIndex + 1) % totalSlides;
    updateSlider();
  }, 10000);

  // Pause autoplay on user interaction
  const sliderSection = document.getElementById('ecosystem');
  if (sliderSection) {
    sliderSection.addEventListener('click', () => {
      clearInterval(autoplayTimer);
    });
  }

  // --- 6. PARALLAX-INSPIRED ROCKET LAUNCH / UPWARD MOMENTUM VISUAL ---
  const momentumSection = document.getElementById('momentum');
  const rocket = document.getElementById('rocket');
  const stage1 = document.getElementById('stageMarker1');
  const stage2 = document.getElementById('stageMarker2');
  const stage3 = document.getElementById('stageMarker3');
  
  window.addEventListener('scroll', () => {
    if (!momentumSection || !rocket) return;
    
    const sectionRect = momentumSection.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    
    // Calculate if section is active in viewport
    if (sectionRect.top < viewportHeight && sectionRect.bottom > 0) {
      // Calculate how far section has scrolled (0 to 1)
      // 0 means section top is at viewport bottom. 1 means section bottom is at viewport top.
      // Use an entry offset so the rocket begins at the bottom as the
      // section first becomes visible (prevents rocket already being
      // past stage 2 on entry). Then shrink the effective scroll window
      // so the rocket finishes while the section is visible.
      const entryOffset = viewportHeight * 0.8; // wait this many px of viewport before progress starts
      const effective = (viewportHeight - sectionRect.top - entryOffset);
      const scrollTotal = viewportHeight + (sectionRect.height * 0.5) - entryOffset;
      const scrollProgress = effective / scrollTotal;
      
      // Fine-tune progress to match active track region (clamp between 0 and 1)
      const clampedProgress = Math.max(0, Math.min(1, scrollProgress));

      // Speed multiplier to make rocket travel slightly faster relative to scroll
      const speedMultiplier = 1.3; // increase (>1) moves rocket faster
      const adjustedProgress = Math.max(0, Math.min(1, clampedProgress * speedMultiplier));

      // Track height is about 480px, max position bottom: 440px, min position bottom: 50px
      const minBottom = 50;
      const maxBottom = 450;
      const calculatedBottom = minBottom + (adjustedProgress * (maxBottom - minBottom));

      // Update custom property or direct style
      rocket.style.setProperty('--rocket-y', `${calculatedBottom - minBottom}px`);
      
      // Active states for markers based on rocket heights
      if (calculatedBottom >= 400) {
        stage1.classList.add('active');
        stage2.classList.add('active');
        stage3.classList.add('active');
      } else if (calculatedBottom >= 240) {
        stage1.classList.add('active');
        stage2.classList.add('active');
        stage3.classList.remove('active');
      } else {
        stage1.classList.add('active');
        stage2.classList.remove('active');
        stage3.classList.remove('active');
      }
    }
  });

  // --- 7. SCROLL-TO-TOP FOOTER BUTTON ---
  const scrollTopBtn = document.getElementById('scrollTopBtn');
  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }
});
