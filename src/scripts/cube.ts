// The service cube under the hero: it turns one face per step as the page scrolls,
// then tips forward to show the logo. Without motion it stays still, showing three faces.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const section = document.querySelector<HTMLElement>('[data-cube]');

if (section) {
  const cube = section.querySelector<HTMLElement>('.cube')!;
  const scene = section.querySelector<HTMLElement>('.cube-scene')!;
  const lines = [...section.querySelectorAll<HTMLElement>('.cube-line')];
  const setStep = (i: number) => {
    section.dataset.step = String(i);
    lines.forEach((line, k) => line.classList.toggle('is-on', k === i));
  };
  setStep(0);

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    section.classList.add('is-live');
    ScrollTrigger.refresh();
    gsap.set(cube, { rotationX: -16, rotationY: 28 });

    // Rest on each face for a moment, then turn to the next
    const tl = gsap.timeline({ defaults: { ease: 'power2.inOut', duration: 1 } });
    tl.addLabel('s0').to({}, { duration: 0.35 });
    [1, 2, 3].forEach((i) => {
      tl.to(cube, { rotationY: 28 - 90 * i }).addLabel(`s${i}`).to({}, { duration: 0.35 });
    });
    tl.to(cube, { rotationX: -58, rotationY: -360, duration: 1.2 }).addLabel('s4').to({}, { duration: 0.3 });

    const labels = [0, 1, 2, 3, 4].map((i) => tl.labels[`s${i}`]);
    ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      animation: tl,
      scrub: 0.7,
      snap: { snapTo: 'labels', duration: { min: 0.25, max: 0.7 }, ease: 'power2.inOut', inertia: false, delay: 0.08 },
      onUpdate: () => {
        const t = tl.time();
        let best = 0;
        labels.forEach((at, i) => {
          if (Math.abs(at - t) < Math.abs(labels[best] - t)) best = i;
        });
        setStep(best);
      },
    });

    // A mouse tilts the scene a little; touch screens get a slow float from the CSS instead
    let off = () => {};
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const tiltX = gsap.quickTo(scene, 'rotationX', { duration: 0.8, ease: 'power3.out' });
      const tiltY = gsap.quickTo(scene, 'rotationY', { duration: 0.8, ease: 'power3.out' });
      const move = (e: PointerEvent) => {
        tiltY((e.clientX / innerWidth - 0.5) * 10);
        tiltX((e.clientY / innerHeight - 0.5) * -8);
      };
      addEventListener('pointermove', move, { passive: true });
      off = () => removeEventListener('pointermove', move);
    }

    return () => {
      off();
      section.classList.remove('is-live');
      gsap.set([cube, scene], { clearProps: 'transform' });
      setStep(0);
    };
  });
}
