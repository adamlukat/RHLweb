{
  // To receive form messages directly, paste a form service URL here (Formspree, Basin, your own API).
  // While it is empty, the form prepares an email for the visitor to send.
  const FORM_ENDPOINT = '';
  const EMAIL = 'rabiulawal01@yahoo.com';

  const $ = id => document.getElementById(id);
  const pages = [...document.querySelectorAll('[data-page]')];
  const nav = $('nav'), burger = $('burger');

  // Pages: #work shows the Work page, #golazo shows Work and scrolls to Golazo.
  const menu = open => { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); document.body.style.overflow = open ? 'hidden' : ''; };
  const route = () => {
    const target = $(location.hash.slice(1)) || $('home');
    const page = target.closest('[data-page]') || $('home');
    pages.forEach(p => p.hidden = p !== page);
    nav.querySelectorAll('a').forEach(a => a.getAttribute('href') === '#' + page.id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    document.title = page.id === 'home' ? 'Rabiu Hassan Lawal' : page.id[0].toUpperCase() + page.id.slice(1) + ' | Rabiu Hassan Lawal';
    menu(false);
    target === page ? scrollTo(0, 0) : target.scrollIntoView();
  };
  addEventListener('hashchange', route);
  route();
  burger.addEventListener('click', () => menu(!nav.classList.contains('open')));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); burger.focus(); } });
  matchMedia('(min-width:901px)').addEventListener('change', () => menu(false));

  // Opening sequence. The drawing is CSS; this parts the screen and lands the mark in the header.
  const root = document.documentElement, intro = $('intro');
  if (root.classList.contains('intro')) {
    const small = document.querySelector('.top .home .mark'), large = intro.querySelector('.mark');
    const skips = ['pointerdown', 'keydown', 'wheel', 'touchmove'];
    let opening = false;
    const open = async () => {
      if (opening) return;
      opening = true;
      clearTimeout(timer);
      skips.forEach(k => removeEventListener(k, open));
      intro.style.pointerEvents = 'none';
      large.getAnimations({ subtree: true }).forEach(a => a.finish());
      const from = large.getBoundingClientRect(), to = small.getBoundingClientRect();
      const move = { duration: 1000, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' };
      intro.querySelector('.name').animate({ opacity: 0 }, { duration: 260, fill: 'forwards' });
      intro.querySelector('.up').animate({ transform: 'translateY(-101%)' }, move);
      intro.querySelector('.down').animate({ transform: 'translateY(101%)' }, move);
      const flight = large.animate({
        transform: `translate(${to.left - from.left}px,${to.top - from.top}px) scale(${to.width / from.width})`,
        strokeWidth: '5.6'
      }, move);
      try { await flight.finished; } catch {}
      root.classList.remove('intro');
    };
    const timer = setTimeout(open, 2450);
    skips.forEach(k => addEventListener(k, open, { passive: true }));
  }

  // The mark draws itself once: stem, bowl, leg, crossbar, L.
  const mark = $('sign').querySelector('svg');
  if ('IntersectionObserver' in window) {
    mark.classList.add('draw');
    const seen = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { mark.classList.add('on'); seen.disconnect(); } }, { threshold: .4 });
    seen.observe(mark);
  }

  const say = (el, text) => { const was = el.dataset.was ||= el.textContent; el.textContent = text; clearTimeout(el.t); el.t = setTimeout(() => el.textContent = was, 2200); };
  let saver = null;
  window.claude?.use?.('downloads').then(d => saver = d).catch(() => {});

  document.addEventListener('click', async e => {
    const el = e.target.closest('[data-copy],[data-reason],a[download]');
    if (!el) return;
    if (el.dataset.reason) $('f-reason').value = el.dataset.reason;
    if (el.dataset.copy) {
      const src = $(el.dataset.copy);
      const text = src.children.length ? [...src.children].map(p => p.textContent).join('\n\n') : src.textContent;
      try { await navigator.clipboard.writeText(text); say(el, 'Copied'); }
      catch { getSelection().selectAllChildren(src); say(el, 'Selected. Press copy'); }
    }
    if (el.hasAttribute('download') && saver) {
      e.preventDefault();
      try { await saver.save({ filename: el.download, data: await (await fetch(el.href)).blob() }); } catch { say(el, 'Not saved'); }
    }
  });

  const form = $('form');
  if (FORM_ENDPOINT) $('send').textContent = 'Send message';
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    if (FORM_ENDPOINT) {
      $('send').disabled = true;
      try {
        const r = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(f) });
        if (!r.ok) throw 0;
        form.reset(); say($('send'), 'Message sent');
      } catch { say($('send'), 'Not sent. Write to ' + EMAIL); }
      $('send').disabled = false;
      return;
    }
    const body = `${f.message}\n\n${f.name}\n${f.email}`;
    $('draft').textContent = body;
    $('mailto').href = `mailto:${EMAIL}?subject=${encodeURIComponent(f.reason + ' enquiry from ' + f.name)}&body=${encodeURIComponent(body)}`;
    form.hidden = true; $('ready').hidden = false; $('ready').focus();
  });
  $('edit').addEventListener('click', () => { form.hidden = false; $('ready').hidden = true; $('f-message').focus(); });
}
