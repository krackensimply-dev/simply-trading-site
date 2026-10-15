(() => {
  document.querySelectorAll('.review-carousel').forEach(carousel => {
    const track = carousel.querySelector('.whop-review-track');
    const viewport = carousel.querySelector('.whop-review-viewport');
    const slides = [...track.querySelectorAll('.whop-review-slide')];
    const pause = carousel.querySelector('[data-review-pause]');
    const position = carousel.querySelector('.review-position');
    const playback = carousel.querySelector('[data-review-playback]');
    const status = carousel.querySelector('[data-review-status]');
    const reduced = matchMedia('(prefers-reduced-motion:reduce)');
    let index = 0, paused = reduced.matches, keyboardFocus = false, timer, transitionTimer, gesture;
    function update() {
      position.textContent = `${index * 2 + 1}–${index * 2 + 2} / ${slides.length * 2}`;
      pause.textContent = paused ? 'Play rotation' : 'Pause rotation';
      pause.setAttribute('aria-pressed', String(paused));
      playback.textContent = paused ? 'Paused' : keyboardFocus ? 'Paused for keyboard navigation' : document.hidden ? 'Paused while tab is hidden' : 'Playing · every 6 seconds';
      slides.forEach((slide, i) => slide.setAttribute('aria-hidden', String(i !== index)));
    }
    function schedule() {
      clearTimeout(timer);
      if (!paused && !keyboardFocus && !document.hidden && slides.length > 1) {
        timer = setTimeout(() => show(index + 1), 6000);
      }
      update();
    }
    function show(next, announce = false) {
      index = (next + slides.length) % slides.length;
      clearTimeout(transitionTimer);
      carousel.classList.add('is-transitioning');
      track.style.transform = `translateX(-${index * 100}%)`;
      transitionTimer = setTimeout(() => carousel.classList.remove('is-transitioning'), reduced.matches ? 0 : 600);
      if (announce) status.textContent = `Reviews ${index * 2 + 1} and ${index * 2 + 2} of ${slides.length * 2}`;
      schedule();
    }
    carousel.querySelector('[data-review-prev]').addEventListener('click', () => show(index - 1, true));
    carousel.querySelector('[data-review-next]').addEventListener('click', () => show(index + 1, true));
    pause.addEventListener('click', () => { paused = !paused; keyboardFocus = false; schedule(); });
    carousel.addEventListener('focusin', event => {
      keyboardFocus = event.target.matches(':focus-visible'); schedule();
    });
    carousel.addEventListener('focusout', event => {
      if (!carousel.contains(event.relatedTarget)) { keyboardFocus = false; schedule(); }
    });
    viewport.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault(); keyboardFocus = true; show(index + (event.key === 'ArrowRight' ? 1 : -1), true);
      }
    });
    viewport.addEventListener('pointerdown', event => { gesture = {x:event.clientX,y:event.clientY}; clearTimeout(timer); }, {passive:true});
    viewport.addEventListener('pointerup', event => {
      if (!gesture) return;
      const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
      gesture = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) show(index + (dx < 0 ? 1 : -1), true);
      else schedule();
    }, {passive:true});
    ['pointercancel','pointerleave'].forEach(name => viewport.addEventListener(name, () => { if (gesture) { gesture = null; schedule(); } }, {passive:true}));
    document.addEventListener('visibilitychange', schedule);
    reduced.addEventListener('change', () => { if (reduced.matches) paused = true; schedule(); });
    schedule();
  });
})();
