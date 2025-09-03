/* script.js
   - Direct SweetAlert happy-birthday on load
   - Card flip/click toggle
   - Cursor-controlled horizontal photo gallery
   - Lightweight canvas hearts background
*/

/* -------------------------
   1) SweetAlert direct popup (no name prompt)
   ------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  // Show a single happy-birthday modal once on load
  try {
    Swal.fire({
      title: '🎉 Happy Birthday! 🎉',
      html: 'Wishing you a day full of love, laughter and sweet memories. ❤️',
      confirmButtonText: 'Open my surprise 🎁',
      allowOutsideClick: false,
      didClose: () => {
        // option: play music if audio is there
        const audio = document.getElementById('linkmp3');
        try { audio && audio.play().catch(()=>{}); } catch(e){}
      }
    });
  } catch (e) {
    // SweetAlert not available: silently continue
    const audio = document.getElementById('linkmp3');
    try { audio && audio.play().catch(()=>{}); } catch(e){}
  }

  // initialize gallery behavior
  initGallery();
  initCards();
  initHeartsCanvas();
});

/* -------------------------
   2) Card flipping behavior
   ------------------------- */
function initCards() {
  document.querySelectorAll('.card').forEach(card => {
    // click toggles flipped class (also hover flips due to CSS)
    card.addEventListener('click', () => card.classList.toggle('flipped'));
    // keyboard accessibility - Enter toggles
    card.setAttribute('tabindex', '0');
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') card.classList.toggle('flipped');
    });
  });
}

/* -------------------------
   3) Photo gallery - cursor controlled sliding
   - Usage: place <img> tags inside .photo-gallery -> wrap automatically
   ------------------------- */
function initGallery() {
  const gallery = document.querySelector('.photo-gallery');
  if (!gallery) return;

  // If user placed raw images inside .photo-gallery, wrap them into .photo-track
  let track = gallery.querySelector('.photo-track');
  if (!track) {
    track = document.createElement('div');
    track.className = 'photo-track';
    // Move existing img children into track
    const imgs = Array.from(gallery.querySelectorAll('img'));
    if (imgs.length === 0) {
      gallery.classList.add('empty');
    } else {
      imgs.forEach(img => track.appendChild(img));
    }
    gallery.appendChild(track);
  }

  // Mouse position mapping -> track translate
  let rafId = null;
  let targetX = 0;
  let currentX = 0;

  function updateTransform() {
    // ease toward target
    currentX += (targetX - currentX) * 0.12;
    track.style.transform = `translateX(${currentX}px)`;
    rafId = requestAnimationFrame(updateTransform);
  }

  // When mouse moves inside gallery, map X to translate range
  gallery.addEventListener('mousemove', (ev) => {
    const rect = gallery.getBoundingClientRect();
    const mx = ev.clientX - rect.left; // 0 .. width
    const w = rect.width;
    // track width (total)
    const trackWidth = track.scrollWidth;
    const visibleWidth = w;
    // Available overflow space negative (track shows more than container)
    const overflow = Math.max(0, trackWidth - visibleWidth);
    if (overflow <= 1) {
      targetX = 0; // nothing to scroll
      return;
    }
    // map mouse pos to -overflow .. 0
    const pct = mx / w; // 0..1
    targetX = -Math.round(overflow * pct);
    if (!rafId) updateTransform();
  });

  // touch support: allow swiping on mobile
  let startX = 0, startScroll = 0;
  gallery.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
    startScroll = currentX;
  }, {passive:true});
  gallery.addEventListener('touchmove', (e) => {
    const dx = e.touches[0].clientX - startX;
    targetX = startScroll + dx;
  }, {passive:true});

  // mouseleave: gently center/stop
  gallery.addEventListener('mouseleave', () => {
    // do nothing — keep last position
  });

  // init RAF so transform applied even without mousemove
  if (!rafId) updateTransform();
}

/* -------------------------
   4) Canvas hearts/particles background
   - lightweight 2D heart particle system
   ------------------------- */
function initHeartsCanvas() {
  const canvas = document.getElementById('birthdayCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = canvas.width = window.innerWidth;
  let h = canvas.height = window.innerHeight;
  const hearts = [];

  function rand(min, max){ return Math.random()*(max-min)+min; }

  function makeHeart() {
    // create a small heart particle
    return {
      x: rand(0, w),
      y: h + rand(10, 120),
      vy: rand(0.4, 1.4) * -1,
      size: rand(8, 30),
      angle: rand(0, Math.PI*2),
      va: rand(-0.02, 0.02),
      hue: rand(320, 360),
      opacity: rand(0.6, 1),
      sway: rand(0.5, 2)
    };
  }

  // seed
  for (let i=0;i<36;i++) hearts.push(makeHeart());

  function drawHeart(x,y,s, hue, a){
    // simple heart path (scaled)
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(s/30, s/30);
    ctx.rotate(0);
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.bezierCurveTo(0,-7, -12,-15, -20,-5);
    ctx.bezierCurveTo(-30,8, -10,30, 0,45);
    ctx.bezierCurveTo(10,30, 30,8, 20,-5);
    ctx.bezierCurveTo(12,-15, 0,-7, 0,0);
    ctx.closePath();
    ctx.fillStyle = `hsla(${hue},85%,65%,${a})`;
    ctx.fill();
    ctx.restore();
  }

  function resize(){
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);

  function step(){
    ctx.clearRect(0,0,w,h);
    // occasionally spawn new hearts
    if (Math.random() < 0.08) hearts.push(makeHeart());
    // update and draw
    for (let i = hearts.length-1; i>=0; i--){
      const p = hearts[i];
      p.y += p.vy;
      p.x += Math.sin(p.angle) * p.sway;
      p.angle += p.va;
      // reduce opacity slightly as it rises
      p.opacity *= 0.9995;
      drawHeart(p.x, p.y, p.size, p.hue, p.opacity);
      // remove if too high or invisible
      if (p.y < -80 || p.opacity < 0.02) hearts.splice(i,1);
    }
    requestAnimationFrame(step);
  }
  step();
  
}
