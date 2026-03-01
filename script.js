/**
 * Dimo's Pizza – Interactive Menu
 * script.js
 *
 * Single IIFE state machine.
 * No frameworks, no dependencies.
 */
(function () {
  'use strict';

  // ─── STATE ────────────────────────────────────────
  let activeSection = null; // string id | null
  let isAnimating   = false;

  // Animation durations (ms) — must match CSS custom properties
  var DUR_EXPAND   = 350;
  var DUR_COLLAPSE = 260;

  // ─── ELEMENT REFERENCES ──────────────────────────
  const sections = Array.from(document.querySelectorAll('.menu-section'));

  /**
   * Transform origins keyed by section id.
   * Each section "blooms" from its quadrant corner.
   */
  const ORIGINS = {
    'section-pizza':        'top left',
    'section-accomplices':  'top right',
    'section-drinks':       'bottom left',
    'section-desserts':     'bottom right',
  };

  // ─── INITIALISE ──────────────────────────────────
  function init() {
    sections.forEach(function (section) {
      const trigger  = section.querySelector('.section-trigger');
      const closeBtn = section.querySelector('.close-btn');
      const panel    = section.querySelector('.section-panel');

      // Set default transform origin from quadrant map
      panel.style.transformOrigin = ORIGINS[section.id] || 'center center';

      trigger.addEventListener('click', function () {
        handleTriggerClick(section);
      });

      closeBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        collapseSection(section);
      });
    });

    // Escape key → close active panel
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && activeSection) {
        var active = document.getElementById(activeSection);
        if (active) collapseSection(active);
      }
    });

    // Update transform origins on resize
    updateOrigins();
    window.addEventListener('resize', debounce(updateOrigins, 120));
  }

  // ─── HANDLE TRIGGER CLICK ────────────────────────
  function handleTriggerClick(section) {
    if (isAnimating) return;

    var sectionId = section.id;

    if (activeSection === sectionId) {
      // Same section tapped → collapse
      collapseSection(section);
    } else if (activeSection) {
      // Different section open → collapse old, then expand new
      var oldSection = document.getElementById(activeSection);
      collapseSection(oldSection, function () {
        expandSection(section);
      });
    } else {
      // Nothing open → expand
      expandSection(section);
    }
  }

  // ─── EXPAND ──────────────────────────────────────
  function expandSection(section) {
    if (isAnimating) return;
    isAnimating = true;

    var panel = section.querySelector('.section-panel');

    // Reset scroll to top before revealing
    panel.scrollTop = 0;

    // Start animation
    panel.classList.add('is-animating');
    section.setAttribute('aria-expanded', 'true');
    activeSection = section.id;
    document.body.style.overflow = 'hidden';

    // Cleanup: fires on transitionend OR after timeout (whichever comes first)
    var done = false;
    function onExpanded(e) {
      // If called from transitionend, filter to relevant properties only
      if (e && e.propertyName !== 'opacity' && e.propertyName !== 'transform') return;
      if (done) return;
      done = true;

      panel.removeEventListener('transitionend', onExpanded);
      panel.classList.remove('is-animating');
      isAnimating = false;

      var closeBtn = section.querySelector('.close-btn');
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    }

    panel.addEventListener('transitionend', onExpanded);
    // Fallback: guarantee cleanup even if transitionend never fires
    setTimeout(onExpanded, DUR_EXPAND + 60);
  }

  // ─── COLLAPSE ────────────────────────────────────
  function collapseSection(section, callback) {
    if (!section) return;
    // Allow collapse even mid-animation when a callback (chained transition) is provided
    if (isAnimating && !callback) return;
    isAnimating = true;

    var panel = section.querySelector('.section-panel');

    panel.classList.add('is-animating');
    section.setAttribute('aria-expanded', 'false');
    activeSection = null;
    document.body.style.overflow = '';

    var done = false;
    function onCollapsed(e) {
      if (e && e.propertyName !== 'opacity' && e.propertyName !== 'transform') return;
      if (done) return;
      done = true;

      panel.removeEventListener('transitionend', onCollapsed);
      panel.classList.remove('is-animating');
      isAnimating = false;

      var trigger = section.querySelector('.section-trigger');
      if (trigger) trigger.focus({ preventScroll: true });

      if (typeof callback === 'function') callback();
    }

    panel.addEventListener('transitionend', onCollapsed);
    // Fallback: guarantee cleanup even if transitionend never fires
    setTimeout(onCollapsed, DUR_COLLAPSE + 60);
  }

  // ─── UPDATE TRANSFORM ORIGINS ────────────────────
  function updateOrigins() {
    var isMobile = window.matchMedia('(max-width: 600px)').matches;
    sections.forEach(function (section) {
      var panel = section.querySelector('.section-panel');
      panel.style.transformOrigin = isMobile
        ? 'top center'
        : (ORIGINS[section.id] || 'center center');
    });
  }

  // ─── UTILITY: DEBOUNCE ───────────────────────────
  function debounce(fn, delay) {
    var timer;
    return function () {
      clearTimeout(timer);
      timer = setTimeout(fn, delay);
    };
  }

  // ─── BOOT ────────────────────────────────────────
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
