/**
 * HumanDB Startup Detail Page — Interactive UI, Validation & Animations
 */
(function () {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------
     1. Toast Notification Helper
  --------------------------------------------------------- */
  const toastStack = document.getElementById('toastStack');
  function showToast(title, message, variant = 'success') {
    if (!toastStack) return;
    const toast = document.createElement('div');
    toast.className = `toast toast--${variant}`;
    toast.setAttribute('role', 'status');

    const titleEl = document.createElement('strong');
    titleEl.textContent = title;
    const msgEl = document.createElement('span');
    msgEl.textContent = message;

    toast.appendChild(titleEl);
    toast.appendChild(msgEl);
    toastStack.appendChild(toast);

    window.setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(16px)';
      toast.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      window.setTimeout(() => toast.remove(), 260);
    }, 4500);
  }

  /* ---------------------------------------------------------
     2. Sticky Subnav, Scrollspy, Back-to-Top & Mobile Drawer
  --------------------------------------------------------- */
  const pageSubnav = document.getElementById('pageSubnav');
  const backToTopBtn = document.getElementById('backToTopBtn');
  const subnavLinks = Array.from(document.querySelectorAll('.subnav-link'));
  const mobileToggle = document.getElementById('mobileNavToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  function updateScrollUI() {
    const y = window.scrollY || window.pageYOffset;
    if (pageSubnav) pageSubnav.classList.toggle('is-scrolled', y > 40);
    if (backToTopBtn) backToTopBtn.hidden = y < 400;

    if (!prefersReducedMotion) {
      document.querySelectorAll('[data-parallax]').forEach((el) => {
        const speed = parseFloat(el.dataset.parallax || '0.08');
        el.style.transform = `translate3d(0, ${(y * speed).toFixed(1)}px, 0)`;
      });
    }
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  backToTopBtn?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });

  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      const expanded = mobileToggle.getAttribute('aria-expanded') === 'true';
      mobileToggle.setAttribute('aria-expanded', String(!expanded));
      mobileDrawer.hidden = expanded;
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileToggle.setAttribute('aria-expanded', 'false');
        mobileDrawer.hidden = true;
      });
    });
  }

  const sections = ['hero', 'discover', 'investment', 'mentors', 'connect']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            subnavLinks.forEach((link) => {
              link.classList.toggle('is-active', link.dataset.section === id);
            });
          }
        });
      },
      { rootMargin: '-30% 0px -55% 0px' }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }

  /* ---------------------------------------------------------
     3. Sidebar "Submit investment enquiry" Shortcut
  --------------------------------------------------------- */
  document.getElementById('sidebarInvestBtn')?.addEventListener('click', () => {
    document.getElementById('investmentFormCard')?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
    window.setTimeout(() => {
      document.getElementById('invName')?.focus({ preventScroll: true });
    }, 350);
  });

  /* ---------------------------------------------------------
     4. Scroll Reveal & Level 3 Mouse 3D Tilt
  --------------------------------------------------------- */
  const revealItems = document.querySelectorAll('.reveal-item');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = parseInt(entry.target.dataset.delay || '0', 10);
            window.setTimeout(() => entry.target.classList.add('is-visible'), delay);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  if (!prefersReducedMotion) {
    document.querySelectorAll('[data-tilt-card]').forEach((card) => {
      const maxTilt = parseFloat(card.dataset.tiltMax || '5');
      card.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        const rotateY = (px * maxTilt * 2).toFixed(2);
        const rotateX = (-py * maxTilt * 2).toFixed(2);
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-2px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ---------------------------------------------------------
     5. Showcase Tabs & Loading State Demo
  --------------------------------------------------------- */
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = `tab-${btn.dataset.tab}`;
      tabButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      tabPanes.forEach((pane) => {
        const match = pane.id === targetId;
        pane.classList.toggle('is-active', match);
        pane.hidden = !match;
      });
    });
  });

  const simulateLoadingBtn = document.getElementById('simulateLoadingBtn');
  const telemetryContent = document.getElementById('telemetryContent');
  if (simulateLoadingBtn && telemetryContent) {
    const emptyMarkup = telemetryContent.innerHTML;
    let isSimulating = false;

    simulateLoadingBtn.addEventListener('click', () => {
      if (isSimulating) return;
      isSimulating = true;
      simulateLoadingBtn.disabled = true;
      simulateLoadingBtn.textContent = 'Loading...';

      telemetryContent.className = 'skeleton-row';
      telemetryContent.innerHTML = `
        <div class="skeleton-box" aria-label="Loading metric"></div>
        <div class="skeleton-box" aria-label="Loading metric"></div>
        <div class="skeleton-box" aria-label="Loading metric"></div>
      `;

      window.setTimeout(() => {
        telemetryContent.className = 'telemetry-empty-state';
        telemetryContent.innerHTML = emptyMarkup;
        simulateLoadingBtn.disabled = false;
        simulateLoadingBtn.textContent = 'Preview Loading State';
        isSimulating = false;
      }, 1100);
    });
  }

  /* ---------------------------------------------------------
     6. Reusable Form Validation + Flask API Submission
  --------------------------------------------------------- */
  function clearFormErrors(form) {
    form.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
    form.querySelectorAll('.field-error').forEach((el) => {
      el.textContent = '';
    });
  }

  function applyFieldErrors(form, errors) {
    Object.entries(errors).forEach(([fieldName, message]) => {
      const input = form.querySelector(`[name="${fieldName}"]`);
      const errEl = form.querySelector(`[data-error-for="${fieldName}"]`);
      if (input) input.classList.add('is-invalid');
      if (errEl) errEl.textContent = message;
    });
  }

  function bindValidatedForm({ formId, endpoint, submitBtnId, feedbackId, onSuccess }) {
    const form = document.getElementById(formId);
    const submitBtn = document.getElementById(submitBtnId);
    const feedback = document.getElementById(feedbackId);
    if (!form || !submitBtn || !feedback) return;

    form.addEventListener('input', (e) => {
      const target = e.target;
      if (!target || !target.name) return;
      target.classList.remove('is-invalid');
      const errEl = form.querySelector(`[data-error-for="${target.name}"]`);
      if (errEl) errEl.textContent = '';
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearFormErrors(form);
      feedback.hidden = true;
      feedback.classList.remove('is-error');

      const payload = Object.fromEntries(new FormData(form).entries());
      const originalLabel = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Validating...';

      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const result = await res.json();

        if (!res.ok || !result.ok) {
          if (result.errors) applyFieldErrors(form, result.errors);
          feedback.hidden = false;
          feedback.classList.add('is-error');
          feedback.innerHTML = '<strong>Please check the highlighted fields.</strong>';
          showToast('Validation Error', 'Please fix the highlighted form fields.', 'error');
          return;
        }

        feedback.hidden = false;
        feedback.innerHTML = `
          <strong>${result.title}</strong>
          <div>${result.message}</div>
          <small>${result.integration_note}</small>
        `;
        showToast(result.title, 'Validated in prototype preview.', 'success');
        form.reset();
        if (typeof onSuccess === 'function') onSuccess();
      } catch (err) {
        feedback.hidden = false;
        feedback.classList.add('is-error');
        feedback.innerHTML =
          '<strong>Connection unavailable.</strong><small>Ensure the Flask server is running.</small>';
        showToast('Network Error', 'Unable to reach Flask validation endpoint.', 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
      }
    });
  }

  bindValidatedForm({
    formId: 'investmentForm',
    endpoint: '/api/enquiries/investment',
    submitBtnId: 'investmentSubmitBtn',
    feedbackId: 'investmentFeedback',
  });

  /* ---------------------------------------------------------
     7. Mentor Section Mode Switcher & Contact Prefill
  --------------------------------------------------------- */
  const mentorModeInput = document.getElementById('mentorModeInput');
  const mentorSubmitBtn = document.getElementById('mentorSubmitBtn');
  const mentorModeBtns = document.querySelectorAll('[data-mentor-mode]');
  const selectedMentorBanner = document.getElementById('selectedMentorBanner');
  const selectedMentorLabel = document.getElementById('selectedMentorLabel');
  const clearSelectedMentor = document.getElementById('clearSelectedMentor');
  const mentorMessageInput = document.getElementById('mMessage');

  function setMentorMode(mode, mentorName = '') {
    if (!mentorModeInput || !mentorSubmitBtn) return;
    mentorModeInput.value = mode;
    mentorModeBtns.forEach((b) => {
      b.classList.toggle('is-active', b.dataset.mentorMode === mode);
    });
    mentorSubmitBtn.textContent =
      mode === 'contact_mentor' ? 'Send Mentor Enquiry' : 'Become a Mentor';

    if (mentorName && selectedMentorBanner && selectedMentorLabel) {
      selectedMentorLabel.textContent = mentorName;
      selectedMentorBanner.hidden = false;
      if (mentorMessageInput && !mentorMessageInput.value.trim()) {
        mentorMessageInput.value = `Hello, I would like to connect regarding ${mentorName}.`;
      }
    } else if (mode === 'become_mentor' && selectedMentorBanner) {
      selectedMentorBanner.hidden = true;
    }
  }

  mentorModeBtns.forEach((btn) => {
    btn.addEventListener('click', () => setMentorMode(btn.dataset.mentorMode));
  });

  document.querySelectorAll('.contact-mentor-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mentorName = btn.dataset.mentorName || 'Mentor Profile';
      setMentorMode('contact_mentor', mentorName);
      document.getElementById('mentorFormAnchor')?.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
      document.getElementById('mFullName')?.focus({ preventScroll: true });
    });
  });

  clearSelectedMentor?.addEventListener('click', () => {
    if (selectedMentorBanner) selectedMentorBanner.hidden = true;
  });

  bindValidatedForm({
    formId: 'mentorForm',
    endpoint: '/api/enquiries/mentor',
    submitBtnId: 'mentorSubmitBtn',
    feedbackId: 'mentorFeedback',
    onSuccess: () => {
      if (selectedMentorBanner) selectedMentorBanner.hidden = true;
      setMentorMode('become_mentor');
    },
  });

  /* ---------------------------------------------------------
     8. Easy Contact Hub (1-Click Recipient Selection)
  --------------------------------------------------------- */
  const directoryCards = document.querySelectorAll('.directory-card');
  const dcRecipientInput = document.getElementById('dcRecipientInput');
  const dcCategoryInput = document.getElementById('dcCategoryInput');
  const activeRecipientLabel = document.getElementById('activeRecipientLabel');
  const activeCategoryBadge = document.getElementById('activeCategoryBadge');

  directoryCards.forEach((card) => {
    card.addEventListener('click', () => {
      const recipient = card.dataset.recipient || 'HumanDB Core Team';
      const category = card.dataset.category || 'General Enquiry';

      directoryCards.forEach((c) => {
        c.classList.toggle('is-selected', c === card);
        const actionEl = c.querySelector('.directory-card__action');
        if (actionEl) actionEl.textContent = c === card ? 'Selected' : 'Select';
      });

      if (dcRecipientInput) dcRecipientInput.value = recipient;
      if (dcCategoryInput) dcCategoryInput.value = category;
      if (activeRecipientLabel) activeRecipientLabel.textContent = recipient;
      if (activeCategoryBadge) activeCategoryBadge.textContent = category;

      document.getElementById('dcName')?.focus({ preventScroll: true });
    });
  });

  bindValidatedForm({
    formId: 'directContactForm',
    endpoint: '/api/enquiries/collaborate',
    submitBtnId: 'directContactSubmitBtn',
    feedbackId: 'directContactFeedback',
  });
})();
