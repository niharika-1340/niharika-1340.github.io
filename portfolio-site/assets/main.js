{
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- light / dark toggle: remembers the visitor's choice, else follows their device ---- */
  const root = document.documentElement;
  const themeBtn = document.getElementById('themeBtn');
  const sysDark = window.matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => getComputedStyle(root).colorScheme.trim() === 'dark' || (getComputedStyle(root).colorScheme.includes('light dark') && sysDark.matches);
  const syncThemeBtn = () => {
    if (!themeBtn) return;
    const d = isDark();
    themeBtn.classList.toggle('is-dark', d);
    themeBtn.setAttribute('aria-label', d ? 'Switch to light mode' : 'Switch to dark mode');
    themeBtn.title = d ? 'Light mode' : 'Dark mode';
  };
  if (themeBtn) themeBtn.addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark';
    root.dataset.mode = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    syncThemeBtn();
  });
  if (sysDark.addEventListener) sysDark.addEventListener('change', syncThemeBtn);
  new MutationObserver(syncThemeBtn).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-mode'] });
  syncThemeBtn();

  /* ---- resume on phones: open the PDF directly instead of the embedded viewer ---- */
  const isPhone = window.matchMedia('(max-width: 760px), (hover: none) and (pointer: coarse)').matches;
  if (isPhone) {
    document.querySelectorAll('a[href$="resume.html"]').forEach(a => {
      a.href = a.getAttribute('href').replace('resume.html', 'resume.pdf');
      a.target = '_blank'; a.rel = 'noopener';
    });
    const frame = document.querySelector('.pdf');
    if (frame) frame.innerHTML =
      '<p>Phones show PDFs best in their own viewer.</p>' +
      '<p><a href="/resume.pdf" target="_blank" rel="noopener" class="btn solid">Open resume (PDF)</a></p>';
  }

  /* ---- nav: shadow on scroll, mobile menu, active section ---- */
  const nav = document.getElementById('nav');
  const menuBtn = document.getElementById('menuBtn');
  const links = document.getElementById('links');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (menuBtn) menuBtn.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  if (links) links.addEventListener('click', e => {
    if (e.target.closest('a')) { links.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false); }
  });

  const navLinks = [...links.querySelectorAll('a[href^="#"]')];
  const sections = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const setActive = id => navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
  if ('IntersectionObserver' in window) {
    const secObs = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) setActive(en.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => secObs.observe(s));
  }

  /* ---- scroll reveal ---- */
  const revealEls = document.querySelectorAll('.reveal');
  if (!reduce && 'IntersectionObserver' in window) {
    const revObs = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); revObs.unobserve(en.target); } });
    }, { threshold: 0.12 });
    revealEls.forEach(el => revObs.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  /* ---- typed role line ---- */
  const roleEl = document.getElementById('role');
  const articleEl = document.getElementById('article');
  // 'an' before vowel sounds; 'CMU' starts with a consonant sound, so it gets 'a'
  const articleFor = w => /^[aeiou]/i.test(w) ? 'an' : 'a';
  const roles = ['assistive robotics researcher', 'manipulation engineer', 'humanoid hardware developer', 'mechanical engineer'];
  if (roleEl && !reduce) {
    let r = 0, i = roles[0].length, deleting = true;
    const tick = () => {
      const word = roles[r];
      if (deleting) {
        i--;
        if (i <= 0) { deleting = false; r = (r + 1) % roles.length; }
      } else {
        i++;
        if (i >= roles[r].length) { deleting = true; roleEl.textContent = roles[r]; return setTimeout(tick, 2200); }
      }
      roleEl.textContent = roles[r].slice(0, Math.max(i, 0)) || '​';
      if (articleEl) articleEl.textContent = articleFor(roles[r]);
      setTimeout(tick, deleting ? 40 : 75);
    };
    setTimeout(tick, 2600);
  }

  /* ---- research carousel ---- */
  const track = document.getElementById('track');
  const slides = track ? [...track.children] : [];
  const dots = document.getElementById('dots');
  let current = 0;
  const go = n => {
    current = (n + slides.length) % slides.length;
    track.scrollTo({ left: slides[current].offsetLeft - track.offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
  };
  if (slides.length) {
    dots.innerHTML = slides.map((_, k) => `<button aria-label="Show item ${k + 1}"></button>`).join('');
    const dotBtns = [...dots.children];
    dotBtns.forEach((b, k) => b.addEventListener('click', () => go(k)));
    document.getElementById('prev').addEventListener('click', () => go(current - 1));
    document.getElementById('next').addEventListener('click', () => go(current + 1));
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(current + 1); }
      if (e.key === 'ArrowLeft')  { e.preventDefault(); go(current - 1); }
    });
    const sync = () => {
      current = Math.round(track.scrollLeft / track.clientWidth);
      dotBtns.forEach((b, k) => b.classList.toggle('on', k === current));
    };
    track.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true });
    sync();
  }

  /* ---- project filters (by skill) + show more ----
     Each card has data-skills="key key ...". Buttons are built from the keys
     actually used, in the order listed here. Rename or add categories here. */
  const SKILLS = {
    learning:    'Robot learning',
    controls:    'Controls',
    planning:    'Planning',
    mech:        'Mechanical design',
    electronics: 'Electronics & mechatronics',
    fab:         'Fabrication & testing',
    software:    'Software & simulation',
  };
  const filters = document.getElementById('filters');
  const cards = [...document.querySelectorAll('#projGrid .proj')];
  const moreBtn = document.getElementById('moreBtn');
  const LIMIT = 9;
  let filter = 'all', expanded = false;
  const skillsOf = card => (card.dataset.skills || '').split(/\s+/).filter(Boolean);
  const renderProjects = () => {
    let shown = 0;
    cards.forEach(card => {
      const match = filter === 'all' || skillsOf(card).includes(filter);
      card.classList.toggle('hide', !match);
      card.classList.toggle('cut', match && filter === 'all' && !expanded && shown >= LIMIT);
      if (match) { shown++; card.classList.add('in'); }
    });
    if (moreBtn) {
      moreBtn.hidden = !(filter === 'all' && cards.length > LIMIT);
      moreBtn.textContent = expanded ? 'Show fewer' : `Show all ${cards.length} projects`;
    }
  };
  if (filters) {
    const used = new Set(cards.flatMap(skillsOf));
    const keys = Object.keys(SKILLS).filter(k => used.has(k));
    filters.innerHTML = '<button class="on" data-f="all">All</button>' +
      keys.map(k => `<button data-f="${k}">${SKILLS[k]}</button>`).join('');
    filters.addEventListener('click', e => {
      const btn = e.target.closest('button'); if (!btn) return;
      [...filters.children].forEach(b => b.classList.toggle('on', b === btn));
      filter = btn.dataset.f;
      renderProjects();
    });
    if (moreBtn) moreBtn.addEventListener('click', () => {
      expanded = !expanded; renderProjects();
      if (!expanded) document.getElementById('projects').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });
    renderProjects();
  }

  /* ---- contact form → email draft ---- */
  const form = document.getElementById('msgForm');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('fName').value.trim();
    const email = document.getElementById('fEmail').value.trim();
    const msg = document.getElementById('fMsg').value.trim();
    const subject = encodeURIComponent('Hello from ' + name);
    const body = encodeURIComponent(msg + '\n\n— ' + name + ' (' + email + ')');
    window.location.href = 'mailto:npant2@andrew.cmu.edu?subject=' + subject + '&body=' + body;
    document.getElementById('fNote').textContent = 'Your email app should open with the message ready to send. If it doesn’t, write to npant2@andrew.cmu.edu directly.';
  });
}
