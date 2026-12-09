(() => {
  const zone = document.querySelector('[data-journey]');
  const frames = [...document.querySelectorAll('[data-frame]')];
  if (!zone || frames.length !== 4) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const connection = navigator.connection;
  if (motion.matches || connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType || '')) return;
  let queued = false;
  function paint() {
    queued = false;
    const rect = zone.getBoundingClientRect();
    const stage = frames[0].parentElement.clientHeight;
    if (rect.bottom < 0 || !stage) return;
    if (motion.matches) {
      frames.forEach((f, i) => { f.style.opacity = i === 0 ? 1 : 0; f.style.transform = ''; });
      return;
    }
    const progress = Math.min(1, Math.max(0, -rect.top / (stage * 1.22)));
    const path = progress * 3;
    let front = 0;
    for (let i=1;i<frames.length;i++) if (i<=path+.99 && frames[i].dataset.ready) front = i;
    const delta = Math.min(1,Math.max(0,path-front+1));
    const blend = delta * delta * (3 - 2*delta);
    frames.forEach((f, i) => {
      f.style.opacity = i === 0 || i === front - 1 ? 1 : i === front ? blend : 0;
      f.style.transform = 'scale('+(1 + Math.max(0,Math.min(1,path-i))*0.16)+')';
    });
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(paint); } }
  function enhance() {
    Promise.all(frames.slice(1).map(async f => {
      f.src = f.dataset.src;
      try { await f.decode(); return true; } catch { return false; }
    })).then(results => {
      if (!results.every(Boolean) || motion.matches) return;
      frames.slice(1).forEach(f => f.dataset.ready = 'true');
      zone.dataset.motion = 'true';
      addEventListener('scroll', queue, {passive:true});
      addEventListener('resize', queue, {passive:true});
      motion.addEventListener('change', queue);
      queue();
    });
  }
  if ('requestIdleCallback' in window) requestIdleCallback(enhance,{timeout:1600});
  else setTimeout(enhance,500);
})();
