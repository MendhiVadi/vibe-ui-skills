// Smooth scrolling. A mouse wheel moves the page in jumps, and an animation tied to scroll copies every
// jump. This glides the page to where the wheel asked for, so the animation glides too.
// A touchpad already glides, so it is left alone, as are touch, keyboard, scrollbar, pinch zoom
// and reduced motion.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const GLIDE = 110;                              // ms; higher is softer and slower to settle
  let goal = 0, now = 0, last = 0, running = false, heard = 0, pad = false;
  const end = () => document.documentElement.scrollHeight - innerHeight;
  const inner = (node, dy) => {                   // a scrolling box under the pointer keeps its own wheel
    for (; node instanceof Element && node !== document.body && node !== document.documentElement; node = node.parentElement) {
      if (node.scrollHeight <= node.clientHeight + 1 || !/auto|scroll/.test(getComputedStyle(node).overflowY)) continue;
      if (dy < 0 ? node.scrollTop > 0 : node.scrollTop + node.clientHeight < node.scrollHeight - 1) return true;
    }
    return false;
  };
  function step(t) {
    if (Math.abs(scrollY - now) > 2) { running = false; return; }   // something else moved the page
    const dt = Math.min(50, t - last); last = t;
    now += (goal - now) * (1 - Math.exp(-dt / GLIDE));
    if (Math.abs(goal - now) < 0.4) { now = goal; running = false; }
    scrollTo({ top: now, behavior: 'instant' });
    if (running) requestAnimationFrame(step);
  }
  addEventListener('wheel', e => {
    if (calm.matches || e.defaultPrevented || e.ctrlKey || e.shiftKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    // A touchpad starts with small steps, a wheel notch with a big one. That decides for the whole gesture.
    if (e.timeStamp - heard > 160) pad = e.deltaMode === 0 && Math.abs(e.deltaY) < 50;
    heard = e.timeStamp;
    if (pad || inner(e.target, e.deltaY)) return;
    e.preventDefault();
    if (!running) { goal = now = scrollY; }
    goal = Math.max(0, Math.min(end(), goal + e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight : 1)));
    if (!running) { running = true; last = performance.now(); requestAnimationFrame(step); }
  }, { passive: false });
})();
