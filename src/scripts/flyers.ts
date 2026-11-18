// The home page flyer carousel. Swiping works without this script (it is a scroll-snap row);
// this adds the buttons, the active state, keyboard control and the slideshow timer.
const root = document.querySelector<HTMLElement>('[data-flyers]');

if (root) {
  const track = root.querySelector<HTMLElement>('.flyers-track')!;
  const slides = [...track.querySelectorAll<HTMLElement>('.flyer')];
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[data-tab]')];
  const toggle = root.querySelector<HTMLButtonElement>('[data-toggle]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const count = slides.length;
  const duration = 7000;

  let index = 0;
  let playing = !reduce.matches;
  let hovered = false;
  let focused = false;
  let visible = true;
  let holdUntil = 0;
  let elapsed = 0;
  let steering = 0;

  const setActive = (next: number) => {
    if (next !== index) elapsed = 0;
    index = next;
    slides.forEach((slide, i) => {
      const on = i === index;
      slide.classList.toggle('is-active', on);
      // Links on cards at the side are reached by moving to that card, not by tabbing into them
      slide.querySelectorAll('a').forEach((a) => (on ? a.removeAttribute('tabindex') : a.setAttribute('tabindex', '-1')));
    });
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-current', String(i === index));
      if (i !== index) tab.style.setProperty('--p', '0');
    });
  };

  const go = (next: number, smooth = true) => {
    const target = ((next % count) + count) % count;
    const slide = slides[target];
    steering = performance.now() + 900;
    track.scrollTo({ left: slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2, behavior: smooth && !reduce.matches ? 'smooth' : 'auto' });
    setActive(target);
  };

  // A swipe or trackpad scroll changes the card in the middle
  let frame = 0;
  track.addEventListener(
    'scroll',
    () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (performance.now() < steering) return;
        const middle = track.scrollLeft + track.clientWidth / 2;
        let nearest = 0;
        let best = Infinity;
        slides.forEach((slide, i) => {
          const gap = Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - middle);
          if (gap < best) {
            best = gap;
            nearest = i;
          }
        });
        if (nearest !== index) setActive(nearest);
      });
    },
    { passive: true },
  );
  track.addEventListener('scrollend', () => (steering = 0));

  // Someone touching or scrolling the row gets time to look before it moves on
  const hold = () => (holdUntil = performance.now() + 9000);
  track.addEventListener('pointerdown', hold, { passive: true });
  track.addEventListener('wheel', hold, { passive: true });

  // A click on a card at the side brings it to the middle instead of following its link
  track.addEventListener('click', (event) => {
    const slide = (event.target as HTMLElement).closest<HTMLElement>('.flyer');
    const i = slide ? slides.indexOf(slide) : -1;
    if (i >= 0 && i !== index) {
      event.preventDefault();
      go(i);
    }
  });

  root.querySelector('[data-prev]')?.addEventListener('click', () => go(index - 1));
  root.querySelector('[data-next]')?.addEventListener('click', () => go(index + 1));
  tabs.forEach((tab, i) => tab.addEventListener('click', () => go(i)));
  root.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') go(index + 1);
    else if (event.key === 'ArrowLeft') go(index - 1);
    else return;
    event.preventDefault();
  });

  const setPlaying = (on: boolean) => {
    playing = on;
    root.classList.toggle('is-paused', !on);
    toggle?.setAttribute('aria-label', on ? 'Pause slideshow' : 'Play slideshow');
  };
  toggle?.addEventListener('click', () => setPlaying(!playing));
  setPlaying(playing);

  root.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') hovered = true;
  });
  root.addEventListener('pointerleave', () => (hovered = false));
  root.addEventListener('focusin', () => (focused = true));
  root.addEventListener('focusout', (event) => {
    if (!root.contains(event.relatedTarget as Node)) focused = false;
  });
  new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { threshold: 0.35 }).observe(root);

  // The timer only runs while nobody is reading, pointing at or touching the cards
  let last = performance.now();
  const tick = (now: number) => {
    const dt = now - last;
    last = now;
    const running = playing && !hovered && !focused && visible && !document.hidden && now > holdUntil;
    if (running) {
      elapsed += dt;
      if (elapsed >= duration) go(index + 1);
    }
    tabs[index]?.style.setProperty('--p', playing ? String(Math.min(1, elapsed / duration)) : '1');
    requestAnimationFrame(tick);
  };

  window.addEventListener('resize', () => go(index, false));
  root.classList.add('is-ready');
  go(0, false);
  requestAnimationFrame(() => {
    // Let the first card's words arrive like the others
    slides[0].classList.remove('is-active');
    requestAnimationFrame(() => {
      setActive(0);
      requestAnimationFrame(tick);
    });
  });
}
