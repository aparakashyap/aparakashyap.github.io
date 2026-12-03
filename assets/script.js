// Theme toggle with localStorage persistence & ARIA sync
const htmlEl = document.documentElement;
const themeToggle = document.getElementById('themeToggle');

function applyTheme(theme) {
  htmlEl.setAttribute('data-theme', theme);
  if (themeToggle) {
    themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
  }
}

const savedTheme = localStorage.getItem('theme') ||
  (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

applyTheme(savedTheme);

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const next = htmlEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem('theme', next);
  });
}

// Mobile menu toggle with ARIA expanded state
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// Active section scrollspy
const sections = document.querySelectorAll('main section[id]');
const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

if ('IntersectionObserver' in window && sections.length && navAnchors.length) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navAnchors.forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { rootMargin: '-30% 0px -60% 0px' });

  sections.forEach(sec => observer.observe(sec));
}

// Publication filtering with ARIA pressed state
const filterBtns = document.querySelectorAll('.filter-btn');
const pubItems = document.querySelectorAll('.pub-item');
const pubCount = document.getElementById('pubCount');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-pressed', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');

    const filter = btn.dataset.filter;
    let visible = 0;

    pubItems.forEach(item => {
      const tags = (item.dataset.tags || '').split(/\s+/);
      const show = filter === 'all' || tags.includes(filter);
      item.classList.toggle('hidden', !show);
      if (show) visible++;
    });

    if (pubCount) {
      pubCount.textContent = String(visible);
    }
  });
});

// BibTeX modal with focus restoration & fallback copy
const modal = document.getElementById('bibModal');
const bibContent = document.getElementById('bibContent');
const closeModal = document.getElementById('closeModal');
const modalBackdrop = document.getElementById('modalBackdrop');
const copyBibBtn = document.getElementById('copyBibBtn');
let lastTriggerBtn = null;

document.querySelectorAll('.bibtex-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    lastTriggerBtn = btn;
    bibContent.textContent = btn.dataset.bib || '';
    copyBibBtn.textContent = 'Copy to Clipboard';
    modal.hidden = false;
    closeModal.focus();
  });
});

function hideModal() {
  modal.hidden = true;
  if (lastTriggerBtn) {
    lastTriggerBtn.focus();
    lastTriggerBtn = null;
  }
}

if (closeModal) closeModal.addEventListener('click', hideModal);
if (modalBackdrop) modalBackdrop.addEventListener('click', hideModal);

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && modal && !modal.hidden) {
    hideModal();
  }
});

if (copyBibBtn) {
  copyBibBtn.addEventListener('click', async () => {
    const text = bibContent.textContent || '';
    try {
      await navigator.clipboard.writeText(text);
      copyBibBtn.textContent = 'Copied!';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(bibContent);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      copyBibBtn.textContent = 'Highlighted — Press Ctrl/Cmd+C';
    }
  });
}
