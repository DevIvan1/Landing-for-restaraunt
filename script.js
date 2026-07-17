/* УГЛИ — интерактив: навигация, reveal, счётчики, табы, лайтбокс, слайдер, форма, угли */

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- навигация ---------- */
const nav = document.getElementById('nav');
addEventListener('scroll', () => nav.classList.toggle('is-scrolled', scrollY > 40), { passive: true });

const burger = document.getElementById('burger');
const navLinks = document.getElementById('navLinks');
burger.addEventListener('click', () => {
  const open = navLinks.classList.toggle('is-open');
  burger.classList.toggle('is-open', open);
  burger.setAttribute('aria-expanded', open);
});
navLinks.addEventListener('click', e => {
  if (e.target.tagName === 'A') {
    navLinks.classList.remove('is-open');
    burger.classList.remove('is-open');
  }
});

/* ---------- reveal при скролле ---------- */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) {
      en.target.classList.add('is-visible');
      revealObserver.unobserve(en.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el, i) => {
  el.style.transitionDelay = `${(i % 4) * 90}ms`;
  revealObserver.observe(el);
});

/* ---------- счётчики ---------- */
const counterObserver = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    counterObserver.unobserve(en.target);
    const el = en.target;
    const target = +el.dataset.count;
    if (reducedMotion) { el.textContent = target; return; }
    const start = performance.now();
    (function tick(now) {
      const p = Math.min((now - start) / 1600, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  });
}, { threshold: 0.6 });
document.querySelectorAll('[data-count]').forEach(el => counterObserver.observe(el));

/* ---------- табы меню ---------- */
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => {
      t.classList.remove('is-active');
      t.setAttribute('aria-selected', 'false');
    });
    tab.classList.add('is-active');
    tab.setAttribute('aria-selected', 'true');
    document.querySelectorAll('.menu__panel').forEach(p =>
      p.classList.toggle('is-active', p.dataset.panel === tab.dataset.tab));
  });
});

/* ---------- лайтбокс ---------- */
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
document.querySelectorAll('.gallery__item').forEach(item => {
  item.addEventListener('click', () => {
    lightboxImg.src = item.dataset.full;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  });
});
function closeLightbox() {
  lightbox.hidden = true;
  lightboxImg.src = '';
  document.body.style.overflow = '';
}
document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !lightbox.hidden) closeLightbox(); });

/* ---------- слайдер отзывов ---------- */
const track = document.getElementById('sliderTrack');
const dotsBox = document.getElementById('sliderDots');
const slides = track.children.length;
let current = 0, timer;

for (let i = 0; i < slides; i++) {
  const dot = document.createElement('button');
  dot.setAttribute('aria-label', `Отзыв ${i + 1}`);
  dot.addEventListener('click', () => { goTo(i); restartAuto(); });
  dotsBox.append(dot);
}
function goTo(i) {
  current = (i + slides) % slides;
  track.style.transform = `translateX(-${current * 100}%)`;
  [...dotsBox.children].forEach((d, n) => d.classList.toggle('is-active', n === current));
}
function restartAuto() {
  clearInterval(timer);
  if (!reducedMotion) timer = setInterval(() => goTo(current + 1), 6000);
}
goTo(0);
restartAuto();

/* ---------- форма брони (без бэкенда — только UI) ---------- */
const form = document.getElementById('bookingForm');
form.addEventListener('submit', e => {
  e.preventDefault();
  if (!form.checkValidity()) { form.reportValidity(); return; }
  // ponytail: заглушка — подключите сюда отправку (fetch на бэкенд / Telegram-бот)
  document.getElementById('bookingSuccess').hidden = false;
});
const dateInput = document.getElementById('bDate');
dateInput.min = new Date().toISOString().split('T')[0];

/* ---------- угли в hero ---------- */
const canvas = document.getElementById('embers');
if (!reducedMotion && canvas) {
  const ctx = canvas.getContext('2d');
  let W, H, sparks = [];

  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  resize();
  addEventListener('resize', resize);

  function spawn() {
    return {
      x: Math.random() * W,
      y: H + 10,
      r: Math.random() * 2.2 + 0.6,
      vy: Math.random() * 0.7 + 0.35,
      vx: (Math.random() - 0.5) * 0.4,
      life: 1,
      decay: Math.random() * 0.004 + 0.002,
      phase: Math.random() * Math.PI * 2
    };
  }
  for (let i = 0; i < 55; i++) {
    const s = spawn();
    s.y = Math.random() * H;
    sparks.push(s);
  }

  (function loop(t) {
    ctx.clearRect(0, 0, W, H);
    sparks.forEach((s, i) => {
      s.y -= s.vy;
      s.x += s.vx + Math.sin(t / 900 + s.phase) * 0.3;
      s.life -= s.decay;
      if (s.life <= 0 || s.y < -10) sparks[i] = spawn();
      const flicker = 0.55 + Math.sin(t / 150 + s.phase) * 0.25;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(232, 200, 126, ${s.life * flicker * 0.8})`;
      ctx.shadowColor = 'rgba(201, 169, 97, .9)';
      ctx.shadowBlur = 8;
      ctx.fill();
    });
    requestAnimationFrame(loop);
  })(0);
}
