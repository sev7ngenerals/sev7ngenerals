// Landing page: public voice call for every signed-in account
(async () => {
  const me = await getProfile(); if (!me) return;
  document.getElementById('roster').insertAdjacentHTML('beforebegin', `<div class="max-w-5xl mx-auto px-4 py-10"><section class="glass-card rounded-2xl p-6 text-sm">
    <h2 class="font-display font-bold text-xl text-white">Public voice call</h2>
    <p class="text-purple-300 mb-3">Open to everyone with an account.</p>
    <ul id="pv-people" class="flex flex-wrap gap-3 mb-3"></ul>
    <div class="flex flex-wrap gap-2"><button type="button" id="pv-join" class="px-4 py-2 rounded bg-purple-600 text-white">Join call</button>
    <button type="button" id="pv-mute" class="px-4 py-2 rounded border border-purple-400 text-white" hidden>Mute</button>
    <button type="button" id="pv-leave" class="px-4 py-2 rounded bg-rose-600 text-white" hidden>Leave</button>
    <button type="button" id="pv-hear" class="px-4 py-2 rounded bg-emerald-700 text-white" hidden>Tap to hear</button></div>
    <p id="pv-msg" role="status" class="text-fuchsia-300 mt-2"></p></section></div>`);
  const $ = id => document.getElementById(id), say = t => $('pv-msg').textContent = t;
  const myId = crypto.randomUUID(), peers = new Map();
  let channel, mic;
  const send = (to, data) => channel?.send({ type: 'broadcast', event: 'signal', payload: { from: myId, to, ...data } });
  const drop = id => { const p = peers.get(id); if (!p) return; p.pc.close(); p.audio.remove(); peers.delete(id); };
  const connect = id => {
    if (peers.has(id)) return peers.get(id);
    const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
    const audio = Object.assign(document.createElement('audio'), { autoplay: true });
    document.body.append(audio);
    const peer = { pc, audio, waiting: [], queue: Promise.resolve() };
    peers.set(id, peer);
    mic.getTracks().forEach(t => pc.addTrack(t, mic));
    pc.ontrack = e => { audio.srcObject = e.streams[0]; audio.play().catch(() => $('pv-hear').hidden = false); };
    pc.onicecandidate = e => e.candidate && send(id, { ice: e.candidate });
    pc.onconnectionstatechange = () => pc.connectionState === 'failed' && say('Could not connect to someone on this network.');
    return peer;
  };
  const handle = ({ from, to, sdp, ice }) => {
    if (to !== myId || !mic) return;
    const peer = connect(from), { pc } = peer;
    peer.queue = peer.queue.then(async () => {
      if (sdp) {
        await pc.setRemoteDescription(sdp);
        for (const c of peer.waiting.splice(0)) await pc.addIceCandidate(c);
        if (sdp.type === 'offer') { await pc.setLocalDescription(await pc.createAnswer()); send(from, { sdp: pc.localDescription }); }
      } else if (pc.remoteDescription) await pc.addIceCandidate(ice);
      else peer.waiting.push(ice);
    }).catch(err => console.warn(err));
  };
  const offer = async id => {
    const { pc } = connect(id);
    await pc.setLocalDescription(await pc.createOffer());
    send(id, { sdp: pc.localDescription });
  };
  const sync = () => {
    const state = channel.presenceState(), ids = Object.keys(state);
    [...peers.keys()].filter(id => !ids.includes(id)).forEach(drop);
    ids.filter(id => id > myId && !peers.has(id)).forEach(offer);
    $('pv-people').replaceChildren(...ids.map(id => {
      const p = state[id].at(-1), li = document.createElement('li');
      li.className = 'flex items-center gap-2 px-3 py-2 rounded-full bg-white/10 text-white';
      if (p.avatar) li.append(Object.assign(document.createElement('img'), { src: p.avatar, alt: '', className: 'w-7 h-7 rounded-full object-cover' }));
      li.append(`${p.name}${p.muted ? ' (muted)' : ''}`);
      return li;
    }));
  };
  const track = () => channel.track({ name: me.gamer_tag, avatar: me.avatar_url, muted: !mic.getAudioTracks()[0].enabled });
  const buttons = on => { $('pv-join').hidden = on; $('pv-mute').hidden = $('pv-leave').hidden = !on; };
  const leave = async (message = '') => {
    [...peers.keys()].forEach(drop);
    mic?.getTracks().forEach(t => t.stop()); mic = null;
    const old = channel; channel = null;
    if (old) await sb.removeChannel(old);
    $('pv-people').replaceChildren(); buttons(false); $('pv-join').disabled = false; $('pv-hear').hidden = true;
    $('pv-mute').textContent = 'Mute'; say(message);
  };
  $('pv-join').onclick = async () => {
    $('pv-join').disabled = true; say('Connecting...');
    try { mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
    catch { return leave('Allow microphone access to join.'); }
    await sb.realtime.setAuth();
    channel = sb.channel('voice:public', { config: { private: true, presence: { key: myId } } });
    channel.on('broadcast', { event: 'signal' }, e => handle(e.payload))
      .on('presence', { event: 'sync' }, () => channel && sync())
      .subscribe(async status => {
        if (status === 'SUBSCRIBED') { buttons(true); say(''); await track(); }
        else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') leave('Could not join. Check that public_call.sql was run.');
      });
  };
  $('pv-mute').onclick = () => {
    const t = mic.getAudioTracks()[0]; t.enabled = !t.enabled;
    $('pv-mute').textContent = t.enabled ? 'Mute' : 'Unmute'; track();
  };
  $('pv-hear').onclick = () => peers.forEach(p => p.audio.play().then(() => $('pv-hear').hidden = true).catch(() => {}));
  $('pv-leave').onclick = () => leave();
})();
