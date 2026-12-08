// The home hero. On load the headline slides in out of register, like ink plates before they line up,
// and the work lands on the stage. After that the last word of the headline cycles through the four
// services and the matching things on the stage give a little hop. A mouse moves the stage in depth,
// scrolling away spreads it apart, and the button pauses all of it. Without motion everything stays still.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
// Keep to the real clock: on a slow phone the opening should skip frames, not crawl
gsap.ticker.lagSmoothing(0);

const hero = document.querySelector<HTMLElement>('[data-hero]');

if (hero) {
  const title = hero.querySelector<HTMLElement>('.hero-title')!;
  const lines = [...hero.querySelectorAll<HTMLElement>('.hero-line')];
  const words = [...hero.querySelectorAll<HTMLElement>('.swap-word')];
  const stage = hero.querySelector<HTMLElement>('.hero-stage')!;
  const layers = [...stage.querySelectorAll<HTMLElement>('[data-depth]')];
  const items = [...stage.querySelectorAll<HTMLElement>('.stage-item')];
  const pause = hero.querySelector<HTMLButtonElement>('[data-hero-pause]')!;

  // Letters of each changing word, so they can flip one after another
  const chars = words.map((word) => {
    const text = word.textContent ?? '';
    word.textContent = '';
    return [...text].map((c) => {
      const span = document.createElement('span');
      span.className = 'ch';
      span.textContent = c;
      word.append(span);
      return span;
    });
  });

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    hero.classList.add('is-live');
    const depth = (el: HTMLElement) => Number(el.dataset.depth ?? 1);
    const hop = (el: HTMLElement, delay = 0) => {
      const target = el.querySelector<HTMLElement>('.bob > *');
      if (!target) return;
      gsap.timeline({ delay })
        .to(target, { y: '-12%', scaleY: 1.06, scaleX: 0.96, rotation: gsap.utils.random(-6, 6), duration: 0.28, ease: 'power2.out' })
        .to(target, { y: 0, scaleY: 1, scaleX: 1, rotation: 0, duration: 0.6, ease: 'back.out(2.4)' });
    };

    // Opening
    const intro = gsap.timeline({ defaults: { ease: 'expo.out' }, delay: 0.1 });
    intro
      .fromTo(lines, { yPercent: 105 }, { yPercent: 0, duration: 1.1, stagger: 0.09 })
      .fromTo(title, { '--rx': '14px', '--ry': '6px' }, { '--rx': '0px', '--ry': '0px', duration: 1.4, ease: 'power3.inOut' }, 0.25)
      .from('.stage-sun', { scale: 0, duration: 1.2 }, 0)
      .from('.stage-ring', { scale: 0.6, opacity: 0, duration: 1.4 }, 0.1)
      .from(items, {
        opacity: 0,
        yPercent: 60,
        scale: 0.5,
        rotation: () => gsap.utils.random(-30, 30),
        duration: 1,
        ease: 'back.out(1.6)',
        stagger: { each: 0.07, from: 'random' },
      }, 0.2)
      .from('.stage-badge', { scale: 0, rotation: -120, duration: 1.2 }, 0.5)
      .from('.stage-spark', { scale: 0, duration: 0.6, stagger: 0.1, ease: 'back.out(3)' }, 0.8)
      .from(['.hero-lede', '.hero-actions'], { opacity: 0, y: 24, duration: 0.9, ease: 'power3.out', stagger: 0.08 }, 0.5);

    // The changing word
    let current = 0;
    const swap = () => {
      const next = (current + 1) % words.length;
      const out = chars[current];
      const into = chars[next];
      const wordOut = words[current];
      const wordIn = words[next];
      gsap.timeline()
        .to(out, { yPercent: -110, rotationX: 70, opacity: 0, duration: 0.45, ease: 'power3.in', stagger: 0.025 })
        .add(() => {
          wordOut.classList.remove('is-on');
          wordIn.classList.add('is-on');
        })
        .fromTo(into, { yPercent: 110, rotationX: -70, opacity: 0 }, { yPercent: 0, rotationX: 0, opacity: 1, duration: 0.7, ease: 'expo.out', stagger: 0.03 })
        .fromTo(title, { '--rx': '3px', '--ry': '1px' }, { '--rx': '0px', '--ry': '0px', duration: 0.6, ease: 'power2.out' }, '<');
      items.filter((el) => el.dataset.for === wordIn.dataset.word).forEach((el, i) => hop(el, 0.45 + i * 0.08));
      current = next;
    };
    const loop = gsap.timeline({ repeat: -1, delay: 2.4, repeatDelay: 0 });
    loop.add(swap, 2.6);

    // Depth on mouse move
    let offPointer = () => {};
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const movers = layers.map((el) => ({
        x: gsap.quickTo(el, 'x', { duration: 1, ease: 'power3.out' }),
        y: gsap.quickTo(el, 'y', { duration: 1, ease: 'power3.out' }),
        d: depth(el),
      }));
      const move = (e: PointerEvent) => {
        const px = e.clientX / innerWidth - 0.5;
        const py = e.clientY / innerHeight - 0.5;
        movers.forEach((m) => {
          m.x(px * -26 * m.d);
          m.y(py * -20 * m.d);
        });
        gsap.to(title, { '--rx': `${px * 4}px`, '--ry': `${py * 3}px`, duration: 0.8, ease: 'power3.out', overwrite: 'auto' });
      };
      addEventListener('pointermove', move, { passive: true });
      offPointer = () => removeEventListener('pointermove', move);
    }

    // Poke anything on the stage and it hops
    const poke = (e: Event) => hop(e.currentTarget as HTMLElement);
    items.forEach((el) => el.addEventListener('pointerdown', poke));

    let paused = false;
    const setRunning = (on: boolean) => {
      loop.paused(!on);
      hero.classList.toggle('is-paused', !on);
    };

    // Scrolling away spreads the stage out; nothing runs while the hero is off screen
    const spread = gsap.timeline({ defaults: { ease: 'none' } });
    layers.forEach((el) => spread.to(el, { yPercent: -18 * depth(el), rotation: (depth(el) - 1) * 6 }, 0));
    spread.to('.hero-copy', { yPercent: 12, opacity: 0.2 }, 0);
    const scroll = ScrollTrigger.create({
      trigger: hero,
      start: 'top top',
      end: 'bottom top',
      scrub: 0.6,
      animation: spread,
      onLeave: () => setRunning(false),
      onEnterBack: () => setRunning(!paused),
    });

    const onPause = () => {
      paused = !paused;
      pause.setAttribute('aria-pressed', String(paused));
      pause.setAttribute('aria-label', paused ? 'Play the animation' : 'Pause the animation');
      setRunning(!paused && scroll.progress < 1);
    };
    pause.addEventListener('click', onPause);

    return () => {
      offPointer();
      items.forEach((el) => el.removeEventListener('pointerdown', poke));
      pause.removeEventListener('click', onPause);
      hero.classList.remove('is-live', 'is-paused');
      words.forEach((w, i) => w.classList.toggle('is-on', i === 0));
      gsap.set([...chars.flat(), ...lines, ...layers, title], { clearProps: 'all' });
    };
  });
}
