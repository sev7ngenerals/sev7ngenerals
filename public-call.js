// Landing page: public voice call. Visitors see the button; joining needs an account
(async () => {
  const me = await getProfile();
  const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const I = {
    call: 'M5 4h4l2 5-3 2a12 12 0 005 5l2-3 5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z',
    cam: 'M3 7h12v10H3zM15 10l6-3v10l-6-3', screen: 'M3 4h18v12H3zM8 20h8M12 16v4',
    mic: 'M9 6a3 3 0 016 0v5a3 3 0 01-6 0zM5 11a7 7 0 0014 0M12 18v3',
    deaf: 'M4 14v-2a8 8 0 0116 0v2M4 14h3v5H4zM17 14h3v5h-3z',
    heart: 'M12 20S4 15 4 9a4 4 0 018-1 4 4 0 018 1c0 6-8 11-8 11z'
  };
  const btn = (id, icon, label) => `<button type="button" id="${id}" aria-label="${label}" title="${label}">${svg(I[icon])}</button>`;
  document.head.insertAdjacentHTML('beforeend', `<style>
  #pv-start{display:flex;flex-direction:column;align-items:center;gap:18px;padding:48px 16px}
  #pv-join{display:inline-flex;align-items:center;justify-content:center;gap:16px;max-width:100%;padding:22px 44px;border-radius:99px;border:2px solid #ffffff66;cursor:pointer;color:#fff;background:linear-gradient(135deg,#7c3aed,#db2777);font:italic 700 24px Rajdhani,Inter,sans-serif;letter-spacing:.2em;animation:pvpulse 2s infinite}
  #pv-join:hover{filter:brightness(1.2)}
  @keyframes pvpulse{0%{box-shadow:0 0 0 0 #a855f7aa}100%{box-shadow:0 0 0 28px #a855f700}}
  #pv-join svg,#pcall svg{fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;width:22px;height:22px}
  #pv-join svg{width:36px;height:36px;flex:none}
  @media (max-width:500px){#pv-join{font-size:17px;letter-spacing:.12em;gap:10px;padding:16px 24px}#pv-join svg{width:26px;height:26px}}
  #pcall,#pv-ask{position:fixed;inset:0;z-index:200;color:#fff;background:#12051f}
  #pcall{display:flex;flex-direction:column;padding:12px;overflow:hidden;isolation:isolate}
  #pcall[hidden],#pv-ask[hidden],#pcall [hidden]{display:none!important}
  #pcall::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(circle at 20% 15%,#a855f766,transparent 50%),radial-gradient(circle at 80% 85%,#ec489955,transparent 50%)}
  #pv-tiles{flex:1;min-height:0;overflow-y:auto;display:grid;gap:12px;grid-template-columns:repeat(var(--cols,1),minmax(0,1fr));grid-auto-rows:minmax(180px,1fr)}
  .pt{position:relative;isolation:isolate;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#ffffff14;border:1px solid #ffffff38;border-radius:26px}
  .pt::before{content:"";position:absolute;inset:-40px;z-index:-1;background:var(--pic,linear-gradient(135deg,#7c3aed,#db2777)) center/cover;filter:blur(34px);opacity:.55}
  .pt.talk{border-color:#e9d5ff;box-shadow:0 0 34px #c084fccc,inset 0 0 24px #c084fc55}
  .pt .pf{width:132px;height:132px;border-radius:50%;object-fit:cover;display:flex;align-items:center;justify-content:center;font-size:52px;font-weight:700;background:#7c3aed;border:3px solid #ffffffa6;box-shadow:0 0 0 8px #ffffff1a}
  .pt video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
  .pt.mirror video{transform:scaleX(-1)}
  .pt small{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);white-space:nowrap;max-width:88%;overflow:hidden;padding:6px 18px;border-radius:99px;background:#ffffff1f;border:1px solid #ffffff45;font:italic 700 16px Rajdhani,Inter,sans-serif;letter-spacing:.12em}
  .pt i{position:absolute;top:8px;right:12px;font-style:normal}
  .pt .hrt{position:absolute;left:65%;top:45%;color:#ff2d6f;font-size:34px;animation:pvrise 1.5s ease-out forwards}
  @keyframes pvrise{to{transform:translateY(-70px) scale(1.4);opacity:0}}
  #pv-msg{text-align:center;margin:6px 0}
  .pv-bar{display:flex;justify-content:center;gap:8px;background:#ffffff14;border:1px solid #ffffff2e;border-radius:28px;padding:10px}
  #pcall button{border:1px solid #ffffff33;background:#ffffff1f;color:#fff;cursor:pointer;border-radius:99px;width:44px;height:44px;display:inline-flex;align-items:center;justify-content:center;padding:0}
  #pcall #pv-mute.off,#pcall #pv-deaf.off,#pcall #pv-leave{background:#ea4335}
  #pcall #pv-leave{width:64px}
  #pcall #pv-leave svg{transform:rotate(135deg)}
  #pcall button.used{background:#c4b5fd;color:#202124}
  #pcall #pv-hear{width:auto;align-self:center;padding:0 18px;margin-bottom:8px;background:#248a52}
  #pv-ask{background:#0b0314e6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;padding:20px}
  #pv-ask a,#pv-ask button{width:240px;padding:13px;border-radius:99px;border:1px solid #ffffff45;color:#fff;font-weight:700;background:none;cursor:pointer}
  #pv-ask a:first-of-type{background:#7c3aed}
  @media (max-width:700px){#pv-tiles{grid-template-columns:repeat(var(--phone,1),minmax(0,1fr))}.pt .pf{width:84px;height:84px;font-size:34px}}
  </style>`);
  document.getElementById('roster').insertAdjacentHTML('beforebegin', `<div id="pv-start">
    <button type="button" id="pv-join" >${svg(I.call)}<span>JOIN PUBLIC CALL</span></button></div>`);
  document.body.insertAdjacentHTML('beforeend', `<div id="pv-ask" role="dialog" aria-modal="true" hidden>
    <h2 class="font-display font-bold text-2xl">Join the public call</h2><p>You need an account to join.</p>
    <a href="login#register">Register</a><a href="login">Log in</a><button type="button" id="pv-no">Not now</button></div>
  <div id="pcall" hidden><div id="pv-tiles"></div><button type="button" id="pv-hear" hidden>Tap to hear</button><p id="pv-msg" role="status"></p>
    <div class="pv-bar">${btn('pv-mute', 'mic', 'Mute')}${btn('pv-cam', 'cam', 'Camera')}${btn('pv-screen', 'screen', 'Share screen')}${btn('pv-heart', 'heart', 'Send a heart')}${btn('pv-deaf', 'deaf', 'Deafen')}${btn('pv-leave', 'call', 'Leave call')}</div></div>`);
  const $ = id => document.getElementById(id), say = t => $('pv-msg').textContent = t;
  const remember = on => { try { on ? sessionStorage.setItem('sevg-join', '1') : sessionStorage.removeItem('sevg-join'); } catch {} };
  if (!me) {
    $('pv-join').onclick = () => { remember(true); $('pv-ask').hidden = false; };
    $('pv-no').onclick = () => { remember(false); $('pv-ask').hidden = true; };
    return;
  }
  const myId = crypto.randomUUID(), peers = new Map(), meters = new Map();
  let channel, mic, ctx, timer, video = null, source = '', deaf = false;
  const send = (to, data) => channel?.send({ type: 'broadcast', event: 'signal', payload: { from: myId, to, ...data } });
  const watch = (id, stream) => { const a = ctx.createAnalyser(); a.fftSize = 512; ctx.createMediaStreamSource(stream).connect(a); meters.set(id, a); };
  const tileOf = id => $('pv-tiles').querySelector(`[data-peer="${CSS.escape(id)}"]`);
  const drop = id => { const p = peers.get(id); if (!p) return; p.pc.close(); p.audio.remove(); peers.delete(id); meters.delete(id); };
  const connect = id => {
    if (peers.has(id)) return peers.get(id);
    const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
    const audio = Object.assign(document.createElement('audio'), { autoplay: true, muted: deaf });
    document.body.append(audio);
    const peer = { pc, audio, waiting: [], queue: Promise.resolve() };
    peers.set(id, peer);
    mic.getTracks().forEach(t => pc.addTrack(t, mic));
    pc.ontrack = e => {
      if (e.track.kind === 'video') { peer.video = new MediaStream([e.track]); return draw(); }
      audio.srcObject = new MediaStream([e.track]); watch(id, audio.srcObject);
      audio.play().catch(() => $('pv-hear').hidden = false);
    };
    pc.onicecandidate = e => e.candidate && send(id, { ice: e.candidate });
    pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') say('Could not connect to someone on this network.'); draw(); };
    return peer;
  };
  const videoLink = pc => pc.getTransceivers().find(t => t.receiver.track.kind === 'video');
  const handle = ({ from, to, sdp, ice }) => {
    if (to !== myId || !mic) return;
    const peer = connect(from), { pc } = peer;
    peer.queue = peer.queue.then(async () => {
      if (sdp) {
        await pc.setRemoteDescription(sdp);
        for (const c of peer.waiting.splice(0)) await pc.addIceCandidate(c);
        if (sdp.type === 'offer') {
          const t = videoLink(pc);
          if (t) { t.direction = 'sendrecv'; await t.sender.replaceTrack(video); }
          await pc.setLocalDescription(await pc.createAnswer()); send(from, { sdp: pc.localDescription });
        }
      } else if (pc.remoteDescription) await pc.addIceCandidate(ice);
      else peer.waiting.push(ice);
    }).catch(err => console.warn(err));
  };
  const offer = async id => {
    const { pc } = connect(id);
    if (!videoLink(pc)) pc.addTransceiver(video || 'video', { direction: 'sendrecv' });
    await pc.setLocalDescription(await pc.createOffer());
    send(id, { sdp: pc.localDescription });
  };
  const draw = () => {
    if (!channel) return;
    const people = Object.entries(channel.presenceState());
    $('pv-tiles').replaceChildren(...people.map(([id, metas]) => {
      const p = metas.at(-1), tile = Object.assign(document.createElement('div'), { className: 'pt' });
      tile.dataset.peer = id;
      const sig = JSON.stringify([p.name, p.avatar, p.muted, p.video, source, (id === myId ? video : peers.get(id)?.video?.getVideoTracks()[0])?.id]);
      const old = $('pv-tiles').querySelector(`[data-peer="${CSS.escape(id)}"]`);
      if (old?.dataset.sig === sig) return old;
      tile.dataset.sig = sig;
      if (p.avatar) tile.style.setProperty('--pic', `url("${encodeURI(p.avatar)}")`);
      const stream = id === myId ? video && new MediaStream([video]) : peers.get(id)?.video;
      if (p.video && stream) {
        if (id === myId && source === 'cam') tile.classList.add('mirror');
        tile.append(Object.assign(document.createElement('video'), { autoplay: true, muted: true, playsInline: true, srcObject: stream }));
      } else tile.append(p.avatar
        ? Object.assign(document.createElement('img'), { src: p.avatar, alt: '', className: 'pf' })
        : Object.assign(document.createElement('span'), { className: 'pf', textContent: bareTag(p.name).charAt(0) }));
      if (p.muted) tile.append(Object.assign(document.createElement('i'), { textContent: '🔇' }));
      tile.append(Object.assign(document.createElement('small'), { textContent: p.name }));
      return tile;
    }));
    const n = people.length;
    $('pv-tiles').style.setProperty('--cols', n < 2 ? 1 : n < 5 ? 2 : 3);
    $('pv-tiles').style.setProperty('--phone', n < 3 ? 1 : 2);
  };
  const sync = () => {
    const ids = Object.keys(channel.presenceState());
    [...peers.keys()].filter(id => !ids.includes(id)).forEach(drop);
    ids.filter(id => id > myId && !peers.has(id)).forEach(offer);
    draw();
  };
  const heart = (id, emoji) => {
    const h = Object.assign(document.createElement('span'), { className: 'hrt', textContent: sevgReactions.clean(emoji) });
    tileOf(id)?.append(h); setTimeout(() => h.remove(), 1500);
  };
  const muted = () => !mic.getAudioTracks()[0].enabled;
  const track = () => channel?.track({ name: me.gamer_tag, avatar: me.avatar_url, muted: muted(), video: video ? source : false });
  const setVideo = (next, from = '') => {
    if (video) { video.onended = null; video.stop(); }
    video = next; source = next ? from : '';
    peers.forEach(({ pc }) => videoLink(pc)?.sender.replaceTrack(video));
    if (video) video.onended = () => setVideo(null);
    $('pv-cam').classList.toggle('used', source === 'cam');
    $('pv-screen').classList.toggle('used', source === 'screen');
    track(); draw();
  };
  const share = async (from, get) => {
    if (source === from) return setVideo(null);
    try {
      const next = (await get()).getVideoTracks()[0];
      if (channel) setVideo(next, from); else next.stop();
    } catch { say(from === 'cam' ? 'Could not open the camera.' : 'Screen sharing was not started.'); }
  };
  const leave = async (message = '') => {
    clearInterval(timer); setVideo(null);
    [...peers.keys()].forEach(drop); meters.clear();
    mic?.getTracks().forEach(t => t.stop()); mic = null;
    const old = channel; channel = null;
    if (old) await sb.removeChannel(old);
    ctx?.close(); ctx = null; deaf = false;
    $('pv-mute').classList.remove('off'); $('pv-deaf').classList.remove('off');
    $('pv-tiles').replaceChildren(); $('pv-hear').hidden = true; say(message);
    if (!message) { $('pcall').hidden = true; document.body.style.overflow = ''; }
    $('pv-join').disabled = false;
  };
  const join = async () => {
    if (channel) return;
    $('pv-join').disabled = true; $('pcall').hidden = false; document.body.style.overflow = 'hidden'; say('Connecting...');
    try { mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
    catch { return leave('Allow microphone access to join. Press the red button to close.'); }
    ctx = new AudioContext(); watch(myId, mic);
    timer = setInterval(() => meters.forEach((a, id) => {
      const d = new Uint8Array(a.fftSize); a.getByteTimeDomainData(d);
      tileOf(id)?.classList.toggle('talk', d.some(v => Math.abs(v - 128) > 8) && !(id === myId && muted()));
    }), 200);
    await sb.realtime.setAuth();
    channel = sb.channel('voice:public', { config: { private: true, presence: { key: myId } } });
    channel.on('broadcast', { event: 'signal' }, e => handle(e.payload))
      .on('broadcast', { event: 'heart' }, e => heart(e.payload.from, e.payload.emoji))
      .on('presence', { event: 'sync' }, () => channel && sync())
      .subscribe(async status => {
        if (status === 'SUBSCRIBED') { say(''); await track(); }
        else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') leave('Could not join. Check that public_call.sql was run.');
      });
  };
  $('pv-join').onclick = join;
  $('pv-mute').onclick = () => {
    if (!mic) return;
    const t = mic.getAudioTracks()[0]; t.enabled = !t.enabled;
    $('pv-mute').classList.toggle('off', !t.enabled); track(); draw();
  };
  $('pv-cam').onclick = () => mic && share('cam', () => navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 24, max: 24 } } }));
  $('pv-screen').hidden = !navigator.mediaDevices.getDisplayMedia;
  $('pv-screen').onclick = () => mic && share('screen', () => navigator.mediaDevices.getDisplayMedia({ video: true }));
  sevgReactions($('pv-heart'), emoji => { channel?.send({ type: 'broadcast', event: 'heart', payload: { from: myId, emoji } }); heart(myId, emoji); });
  $('pv-deaf').onclick = () => { deaf = !deaf; peers.forEach(p => p.audio.muted = deaf); $('pv-deaf').classList.toggle('off', deaf); };
  $('pv-hear').onclick = () => { ctx?.resume(); peers.forEach(p => p.audio.play().then(() => $('pv-hear').hidden = true).catch(() => {})); };
  $('pv-leave').onclick = () => leave();
  // Came back from registering or logging in to join
  try { if (sessionStorage.getItem('sevg-join')) { remember(false); join(); } } catch {}
})();
