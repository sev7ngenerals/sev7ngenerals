// Camera filters for video calls. Everything runs on the person's own device.
(() => {
  const VISION = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
  const MODEL = 'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite';
  const COLOURS = { Beauty: 'brightness(1.08) contrast(.94) saturate(1.1) blur(.6px)', Warm: 'sepia(.3) saturate(1.4)',
    Cool: 'hue-rotate(15deg) saturate(1.1) brightness(1.05)', 'B&W': 'grayscale(1) contrast(1.15)',
    Vintage: 'sepia(.65) contrast(.9) brightness(1.05)', Neon: 'saturate(2.6) contrast(1.3) hue-rotate(-25deg)', Invert: 'invert(1)' };
  // [blend mode, colour, strength]: colour washes, which also work on iPhone
  const WASHES = { White: ['screen', '#ffffff', .25], 'Super White': ['screen', '#f4f8ff', .42], Rosy: ['soft-light', '#ff5c9d', .8],
    Peach: ['soft-light', '#ff9a6b', .9], Gold: ['soft-light', '#ffc400', .85], Ice: ['soft-light', '#49b6ff', .9], Night: ['multiply', '#6b5cff', .55] };
  const FACE = ['Shades', 'Crown', 'Puppy', 'Cat', 'Clown'];
  const NAMES = ['None', ...Object.keys(WASHES), 'Glow', ...Object.keys(COLOURS), 'SΞVG', 'Mirror', 'Pixel', 'Glitch', 'Sparkles', 'Hearts', ...FACE];
  let chosen = 'None', detector, loading;

  const loadFaces = say => loading ||= (async () => {
    say('Loading face filter...');
    const { FaceDetector, FilesetResolver } = await import(`${VISION}/vision_bundle.mjs`);
    detector = await FaceDetector.createFromOptions(await FilesetResolver.forVisionTasks(`${VISION}/wasm`),
      { baseOptions: { modelAssetPath: MODEL }, runningMode: 'VIDEO' });
    say('');
  })().catch(() => { loading = null; say('Face filter could not load. Try again.'); });

  // Draws a sticker on one face, tilted to match the eyes
  function sticker(g, points, w, h) {
    const [a, b, nose] = points.map(p => ({ x: p.x * w, y: p.y * h }));
    const [left, right] = a.x < b.x ? [a, b] : [b, a];
    const d = Math.hypot(right.x - left.x, right.y - left.y);
    const cx = (left.x + right.x) / 2, cy = (left.y + right.y) / 2;
    const tilt = Math.atan2(right.y - left.y, right.x - left.x);
    const noseY = -(nose.x - cx) * Math.sin(tilt) + (nose.y - cy) * Math.cos(tilt);
    g.save(); g.translate(cx, cy); g.rotate(tilt);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000';
    const emoji = (e, x, y, size) => { g.font = `${size}px sans-serif`; g.fillText(e, x, y); };
    const dot = (x, y, r, colour) => { g.fillStyle = colour; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    const ear = (side, colour, tipX, tipY) => { g.fillStyle = colour; g.beginPath();
      g.moveTo(side * d * .45, -d * .9); g.lineTo(side * d * tipX, -d * tipY); g.lineTo(side * d * 1.15, -d * .6); g.fill(); };
    if (chosen === 'Shades') emoji('🕶️', 0, 0, d * 2);
    if (chosen === 'Crown') emoji('👑', 0, -d * 1.7, d * 1.7);
    if (chosen === 'Puppy') { ear(-1, '#8b5a2b', 1.5, .9); ear(1, '#8b5a2b', 1.5, .9); dot(0, noseY, d * .22, '#2b1a12'); }
    if (chosen === 'Cat') {
      ear(-1, '#c084fc', 1.05, 1.9); ear(1, '#c084fc', 1.05, 1.9); dot(0, noseY, d * .1, '#f472b6');
      g.strokeStyle = '#fff'; g.lineWidth = Math.max(2, d * .03);
      for (const s of [-1, 1]) for (const k of [-.15, 0, .15]) { g.beginPath(); g.moveTo(s * d * .25, noseY + d * .1); g.lineTo(s * d, noseY + d * (.1 + k)); g.stroke(); }
    }
    if (chosen === 'Clown') { dot(0, noseY, d * .25, '#ef4444'); emoji('🎉', 0, -d * 1.6, d); }
    g.restore();
  }

  window.filterCamera = async cam => {
    const video = Object.assign(document.createElement('video'), { muted: true, playsInline: true, srcObject: cam });
    const canvas = document.createElement('canvas');
    if (!canvas.captureStream) return cam;
    await video.play();
    const scale = Math.min(1, 640 / video.videoWidth);
    const w = canvas.width = Math.round(video.videoWidth * scale), h = canvas.height = Math.round(video.videoHeight * scale);
    const g = canvas.getContext('2d'), small = document.createElement('canvas');
    small.width = Math.round(w / 14); small.height = Math.round(h / 14);

    const bar = document.createElement('div'), note = document.createElement('span');
    bar.setAttribute('aria-label', 'Camera filters');
    bar.style.cssText = 'position:fixed;z-index:180;top:max(8px,env(safe-area-inset-top));left:8px;right:8px;display:flex;gap:8px;overflow-x:auto;padding:8px;border-radius:99px;background:#180a2ccc;border:1px solid #ffffff30';
    const say = t => note.textContent = t;
    note.style.cssText = 'align-self:center;white-space:nowrap;color:#f0abfc;font-size:12px';
    const buttons = NAMES.map(name => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = name;
      b.style.cssText = 'flex:none;border:1px solid #ffffff30;border-radius:99px;padding:8px 14px;color:#fff;cursor:pointer;font-size:13px';
      b.onclick = () => { chosen = name; mark(); if (FACE.includes(name)) loadFaces(say); };
      return b;
    });
    const mark = () => buttons.forEach(b => b.style.background = b.textContent === chosen ? '#9333ea' : '#ffffff14');
    mark(); bar.append(...buttons, note); document.body.append(bar);
    if (FACE.includes(chosen)) loadFaces(say);

    const draw = () => {
      if (video.readyState < 2) return;
      g.save();
      g.filter = COLOURS[chosen] || 'none';
      g.drawImage(video, 0, 0, w, h);
      g.restore();
      const t = performance.now();
      if (WASHES[chosen]) {
        const [mode, colour, strength] = WASHES[chosen];
        g.save(); g.globalCompositeOperation = mode; g.globalAlpha = strength; g.fillStyle = colour; g.fillRect(0, 0, w, h); g.restore();
      }
      if (chosen === 'Glow') {
        // a tiny copy stretched back up makes a soft bloom
        small.getContext('2d').drawImage(canvas, 0, 0, small.width, small.height);
        g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = .45; g.drawImage(small, 0, 0, w, h); g.restore();
      }
      if (chosen === 'SΞVG') {
        g.save(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = '#a855f7'; g.fillRect(0, 0, w, h); g.restore();
        g.strokeStyle = '#c084fc'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
        g.fillStyle = '#fff'; g.font = 'italic 800 28px sans-serif'; g.fillText('SΞVG', 20, h - 20);
      }
      if (chosen === 'Mirror') { g.save(); g.translate(w, 0); g.scale(-1, 1); g.drawImage(canvas, 0, 0, w / 2, h, 0, 0, w / 2, h); g.restore(); }
      if (chosen === 'Pixel') {
        small.getContext('2d').drawImage(canvas, 0, 0, small.width, small.height);
        g.imageSmoothingEnabled = false; g.drawImage(small, 0, 0, w, h); g.imageSmoothingEnabled = true;
      }
      if (chosen === 'Glitch') for (let i = 0; i < 6; i++) { const y = Math.random() * h; g.drawImage(canvas, 0, y, w, 14, Math.random() * 40 - 20, y, w, 14); }
      if (chosen === 'Sparkles' || chosen === 'Hearts') {
        g.font = '26px sans-serif';
        for (let i = 0; i < 18; i++) g.fillText(chosen === 'Hearts' ? '💜' : '✨', (i * 137) % w, (t / (9 + i % 5) + i * 97) % (h + 30));
      }
      if (FACE.includes(chosen) && detector)
        for (const face of detector.detectForVideo(video, t).detections) sticker(g, face.keypoints, w, h);
    };
    draw();
    const timer = setInterval(draw, 42);
    const out = canvas.captureStream(24), track = out.getVideoTracks()[0], stop = track.stop.bind(track);
    // Turning the camera off also releases the real camera and hides the picker
    track.stop = () => { clearInterval(timer); cam.getTracks().forEach(c => c.stop()); video.srcObject = null; bar.remove(); stop(); };
    cam.getVideoTracks()[0].onended = () => { const ended = track.onended; track.stop(); ended?.(); };
    return out;
  };
})();
