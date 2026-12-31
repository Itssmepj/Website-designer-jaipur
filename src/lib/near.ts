/** Run `load` shortly before `el` scrolls into view. The still picture stays if anything goes wrong. */
export function near(el: Element, load: () => Promise<unknown>) {
  const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); load().catch((err) => console.info('Keeping the still picture.', err?.message)); }, { rootMargin: '700px 0px' });
  io.observe(el);
}
