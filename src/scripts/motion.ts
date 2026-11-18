import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

declare global {
  interface Window {
    __motionReady?: boolean;
  }
}

gsap.registerPlugin(ScrollTrigger);
window.__motionReady = true;

const root = document.documentElement;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const media = gsap.matchMedia();

// Wrap each word so it can be animated, keeping the text readable to everyone
function splitWords(el: HTMLElement) {
  const walk = (node: Node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        (child.textContent ?? '').split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.append(' ');
            return;
          }
          const outer = document.createElement('span');
          outer.className = 'word';
          const inner = document.createElement('span');
          inner.textContent = part;
          outer.append(inner);
          frag.append(outer);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        walk(child);
      }
    });
  };
  walk(el);
  return [...el.querySelectorAll<HTMLElement>('.word > span')];
}

media.add('(prefers-reduced-motion: no-preference)', () => {
  // Page opening headline, line by line
  const lines = gsap.utils.toArray<HTMLElement>('[data-lines] .line > span');
  if (lines.length) {
    gsap.fromTo(lines, { y: 0, yPercent: 110 }, { yPercent: 0, duration: 1.15, ease: 'expo.out', stagger: 0.09, delay: 0.1 });
  }
  gsap.to('[data-intro]', { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, delay: 0.5 });

  // Headings reveal word by word as they arrive
  gsap.utils.toArray<HTMLElement>('[data-words]').forEach((el) => {
    const words = splitWords(el);
    gsap.set(words, { yPercent: 110 });
    ScrollTrigger.create({
      trigger: el,
      start: 'top 88%',
      once: true,
      onEnter: () => gsap.to(words, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.035 }),
    });
  });

  // Statement fills with colour, tied to the scroll
  gsap.utils.toArray<HTMLElement>('[data-fill]').forEach((el) => {
    const words = splitWords(el);
    gsap.set(words, { opacity: 0.16 });
    gsap.to(words, {
      opacity: 1,
      stagger: 0.1,
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 75%', end: 'bottom 45%', scrub: 0.6 },
    });
  });

  // General reveals
  ScrollTrigger.batch('[data-rise]', {
    start: 'top 90%',
    once: true,
    onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.08 }),
  });

  // Images ease out of a slight zoom as they pass
  gsap.utils.toArray<HTMLElement>('[data-zoom]').forEach((el) => {
    gsap.fromTo(
      el,
      { scale: 1.14 },
      { scale: 1, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } },
    );
  });

  // Parallax, stronger on larger screens
  gsap.utils.toArray<HTMLElement>('[data-speed]').forEach((el) => {
    const speed = parseFloat(el.dataset.speed ?? '0');
    gsap.to(el, {
      y: () => speed * window.innerHeight,
      ease: 'none',
      scrollTrigger: { trigger: el.closest('section') ?? el, start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
    });
  });

  // Footer call to action grows into place
  gsap.utils.toArray<HTMLElement>('[data-grow]').forEach((el) => {
    gsap.fromTo(
      el,
      { scale: 0.86, transformOrigin: 'left bottom' },
      { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 40%', scrub: true } },
    );
  });
});

// Each picture drifts at its own rate against the direction of travel
function panelDrift(travel: gsap.core.Tween) {
  gsap.utils.toArray<HTMLElement>('.panel').forEach((panel) => {
    panel.querySelectorAll<HTMLElement>('[data-drift]').forEach((el) => {
      const drift = parseFloat(el.dataset.drift ?? '0');
      gsap.fromTo(el, { xPercent: drift }, { xPercent: -drift, ease: 'none', scrollTrigger: { trigger: panel, containerAnimation: travel, start: 'left right', end: 'right left', scrub: true } });
    });
  });
}

// Desktop: the work showcase pins and travels sideways
media.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
  const section = document.querySelector<HTMLElement>('.showcase');
  const track = section?.querySelector<HTMLElement>('.showcase-track');
  if (!section || !track) return;
  section.classList.add('is-pinned');
  // The track moves by transform, so load its images up front rather than as they arrive
  track.querySelectorAll('img').forEach((img) => (img.loading = 'eager'));
  const distance = () => track.scrollWidth - window.innerWidth;
  const travel = gsap.to(track, {
    x: () => -distance(),
    ease: 'none',
    scrollTrigger: {
      trigger: section,
      pin: true,
      scrub: 0.8,
      end: () => `+=${distance()}`,
      invalidateOnRefresh: true,
    },
  });
  const progress = section.querySelector<HTMLElement>('.showcase-progress span');
  if (progress) {
    gsap.fromTo(progress, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: section, start: 'top top', end: () => `+=${distance()}`, scrub: true } });
  }
  panelDrift(travel);
  return () => section.classList.remove('is-pinned');
});

// Phones and tablets: the same sideways travel, held in place with position: sticky,
// which stays steady while a phone's address bar comes and goes
media.add('(max-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
  const section = document.querySelector<HTMLElement>('.showcase');
  const track = section?.querySelector<HTMLElement>('.showcase-track');
  if (!section || !track) return;
  section.classList.add('is-travel');
  // Only the panels shown at this size count
  const shown = [...track.children].filter((panel) => (panel as HTMLElement).offsetWidth > 0);
  const count = shown.length;
  const distance = () => (count - 1) * window.innerWidth;
  const setHeight = () => {
    section.style.height = `calc(100svh + ${distance()}px)`;
  };
  setHeight();
  ScrollTrigger.addEventListener('refreshInit', setHeight);
  // Load the pictures just before they are needed
  const loader = ScrollTrigger.create({
    trigger: section,
    start: 'top 200%',
    once: true,
    onEnter: () => shown.forEach((panel) => panel.querySelectorAll('img').forEach((img) => (img.loading = 'eager'))),
  });
  const travel = gsap.to(track, {
    x: () => -distance(),
    ease: 'none',
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.35,
      invalidateOnRefresh: true,
      snap: { snapTo: 1 / (count - 1), inertia: false, duration: { min: 0.2, max: 0.5 }, delay: 0.08, ease: 'power2.out' },
    },
  });
  const progress = section.querySelector<HTMLElement>('.showcase-progress span');
  if (progress) {
    gsap.fromTo(progress, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: true } });
  }
  panelDrift(travel);
  return () => {
    loader.kill();
    ScrollTrigger.removeEventListener('refreshInit', setHeight);
    section.classList.remove('is-travel');
    section.style.height = '';
  };
});

// Mouse-driven touches, only where there is a mouse
if (fine && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  // Products lean towards the cursor inside their tiles
  document.querySelectorAll<HTMLElement>('[data-lean]').forEach((tile) => {
    const product = tile.querySelector<HTMLElement>('[data-lean-target]');
    if (!product) return;
    const x = gsap.quickTo(product, 'x', { duration: 0.8, ease: 'power3.out' });
    const y = gsap.quickTo(product, 'y', { duration: 0.8, ease: 'power3.out' });
    const r = gsap.quickTo(product, 'rotate', { duration: 0.8, ease: 'power3.out' });
    tile.addEventListener('pointermove', (event) => {
      const box = tile.getBoundingClientRect();
      const dx = (event.clientX - box.left) / box.width - 0.5;
      const dy = (event.clientY - box.top) / box.height - 0.5;
      x(dx * 32);
      y(dy * 32);
      r(dx * 5);
    });
    tile.addEventListener('pointerleave', () => {
      x(0);
      y(0);
      r(0);
    });
  });

  // Buttons pull gently towards the cursor
  document.querySelectorAll<HTMLElement>('.magnetic').forEach((el) => {
    const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    const y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
    el.addEventListener('pointermove', (event) => {
      const box = el.getBoundingClientRect();
      x((event.clientX - box.left - box.width / 2) * 0.3);
      y((event.clientY - box.top - box.height / 2) * 0.4);
    });
    el.addEventListener('pointerleave', () => {
      x(0);
      y(0);
    });
  });

  // A small "View" label follows the cursor over work
  const tag = document.createElement('div');
  tag.className = 'cursor-tag';
  tag.setAttribute('aria-hidden', 'true');
  tag.textContent = 'View';
  document.body.append(tag);
  const tagX = gsap.quickTo(tag, 'x', { duration: 0.35, ease: 'power3.out' });
  const tagY = gsap.quickTo(tag, 'y', { duration: 0.35, ease: 'power3.out' });
  window.addEventListener('pointermove', (event) => {
    tagX(event.clientX);
    tagY(event.clientY);
  });
  document.querySelectorAll('[data-viewer]').forEach((el) => {
    el.addEventListener('pointerenter', () => tag.classList.add('on'));
    el.addEventListener('pointerleave', () => tag.classList.remove('on'));
    el.addEventListener('click', () => tag.classList.remove('on'));
  });

  // Service rows show their picture beside the cursor
  const peek = document.querySelector<HTMLElement>('.service-peek');
  if (peek) {
    const peekX = gsap.quickTo(peek, 'x', { duration: 0.6, ease: 'power3.out' });
    const peekY = gsap.quickTo(peek, 'y', { duration: 0.6, ease: 'power3.out' });
    const pictures = [...peek.querySelectorAll<HTMLElement>('[data-peek]')];
    document.querySelectorAll<HTMLElement>('[data-peek-row]').forEach((row) => {
      row.addEventListener('pointerenter', () => {
        if (!pictures.some((p) => p.dataset.peek === row.dataset.peekRow)) return;
        peek.classList.add('on');
        pictures.forEach((p) => p.classList.toggle('on', p.dataset.peek === row.dataset.peekRow));
      });
      row.addEventListener('pointerleave', () => peek.classList.remove('on'));
      row.addEventListener('pointermove', (event) => {
        peekX(event.clientX);
        peekY(event.clientY);
      });
    });
  }
}

// Layout can shift once images and fonts arrive
window.addEventListener('load', () => ScrollTrigger.refresh());
document.fonts?.ready.then(() => ScrollTrigger.refresh());
root.classList.add('motion-ready');
