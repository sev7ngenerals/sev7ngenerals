// Member page: chat (text, photos, voice messages) and voice call for clan members of the same game

// Voice relay (TURN) for phones and strict networks: paste the servers from your TURN provider between the brackets
// To switch it on: put your values in place of the YOUR-... words, then delete the // in front of those two lines
const RELAY = [
  // { urls: 'turn:YOUR-SERVER:80', username: 'YOUR-USERNAME', credential: 'YOUR-PASSWORD' },
  // { urls: 'turns:YOUR-SERVER:443?transport=tcp', username: 'YOUR-USERNAME', credential: 'YOUR-PASSWORD' },
];

(async () => {
  const me = await getProfile(); if (!me) return;
  setInterval(async () => { // reload if membership or game changes
    const p = await getProfile();
    if (p && (p.approved !== me.approved || p.main_game !== me.main_game)) location.reload();
  }, 15000);
  if (!me.approved) return;

  document.head.insertAdjacentHTML('beforeend', `<style>
  #ch{position:relative;left:50%;transform:translateX(-50%);width:min(1150px,calc(100vw - 2rem));height:min(82vh,760px);min-height:540px;display:flex;flex-direction:column;border-radius:12px;overflow:hidden;background:#1a1a1e;color:#dddbe3;border:1px solid #3a3743}
  #ch [hidden]{display:none!important}
  #ch button{border:0;color:inherit;cursor:pointer;background:none}
  #ch button:hover{transform:none;box-shadow:none}
  #ch button:disabled{cursor:default}
  #ch #call-leave{background:#c93b45;color:#fff}
  .top{padding:13px 16px;font-weight:700;color:#fff;border-bottom:1px solid #16151a}
  #call{background:#0f0e12;padding:8px;max-height:45%;overflow-y:auto;flex:none}
  #tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}
  .tile{position:relative;background:#2b2932;border-radius:8px;height:110px;display:flex;align-items:center;justify-content:center;border:2px solid transparent}
  .tile .face{width:56px;height:56px;font-size:22px}
  .tile.talk{border-color:#2fbf6b}
  .tile small{position:absolute;left:8px;bottom:5px;right:8px;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #ch #call-hear{background:#248a52;border-radius:6px;padding:8px 14px;margin-top:8px}
  .face{border-radius:50%;object-fit:cover;background:#7c3aed;color:#fff;display:flex;align-items:center;justify-content:center;flex:none;width:32px;height:32px}
  #chat-log{flex:1;min-height:0;overflow-y:auto;padding:8px 0;display:flex;flex-direction:column}
  .row{display:flex;flex-wrap:wrap;gap:0 14px;padding:2px 16px;margin-top:14px;flex:none}
  .row:hover{background:#28262f}
  .row[data-divider]::before{content:attr(data-divider);flex-basis:100%;text-align:center;font-size:12px;color:#96929f;border-bottom:1px solid #38353f;margin-bottom:12px;padding-bottom:4px}
  .row>.face{width:40px;height:40px}
  .col{flex:1;min-width:0}
  .who b{color:#d8b4fe;margin-right:8px}
  .row.mine .who b{color:#f0abfc}
  .who time{font-size:11px;color:#96929f}
  .row.cont{margin-top:0}
  .row.cont>.face{height:0;visibility:hidden}
  .row.cont .who b,.row.cont .who time{display:none}
  .row.cont .who{float:right}
  .bubble{font-size:15px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere}
  .col img.photo{max-width:min(400px,100%);max-height:300px;border-radius:8px;display:block;margin-top:4px}
  .col audio{width:300px;max-width:100%;margin-top:4px}
  #ch .del{font-size:11px;color:#ff7a80;margin-left:8px}
  @media (hover:hover){#ch .row:not(:hover) .del:not(:focus){opacity:0}}
  #chat-msg{color:#ff7a80;font-size:12px;padding:0 16px;margin:0}
  #chat-form{display:flex;align-items:center;gap:4px;margin:8px 12px 14px;padding:4px 8px;background:#222327;border-radius:10px}
  #chat-form>button{width:36px;height:36px;flex:none;font-size:18px}
  #chat-form>#rec.on{background:#c93b45;border-radius:50%}
  #chat-text{flex:1;min-width:0;background:none;border:0;outline:0;box-shadow:none;padding:8px 4px;color:#fff;font-size:16px}
  #call{background:#000;max-height:65%;padding:20px 8px 12px;text-align:center}
  #tiles{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:16px;min-height:120px}
  .tile{background:none;border:0;height:auto;width:96px;height:96px;display:block}
  .tile .face{width:96px;height:96px;font-size:34px;border:3px solid transparent}
  .tile.talk .face{border-color:#2fbf6b}
  .tile.live{width:min(360px,100%);height:202px}
  .tile video{width:100%;height:100%;object-fit:contain;background:#111;border-radius:10px;border:2px solid transparent}
  .tile.talk video{border-color:#2fbf6b}
  .tile small{left:0;right:0;bottom:-18px;text-align:center}
  .tile i{position:absolute;right:0;bottom:0;font-style:normal;background:#da3e44;border-radius:50%;width:28px;height:28px;line-height:28px;font-size:13px}
  .bar{display:flex;justify-content:center;gap:10px;margin-top:30px}
  #ch .bar button{width:52px;height:48px;border-radius:12px;background:#222327;font-size:20px}
  #ch .bar button.off{background:#4a1f23}
  #ch .bar button.used{background:#248a52}
  #ch .bar #call-leave{background:#da3e44;width:76px}
  .top{display:flex;justify-content:space-between;align-items:center}
  #ch svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;vertical-align:middle}
  #ch .top{display:flex;justify-content:flex-end;gap:4px;padding:8px 10px}
  #ch .top button{width:40px;height:40px;border-radius:8px}
  #ch .top button:hover{background:#2b2b31}
  #call-info{text-align:center;margin:0}
  #call-info:empty,#chat-msg:empty{display:none}
  #ch .bar #call-leave svg{transform:rotate(135deg)}
  @media (max-width:700px){
    #ch{height:85vh;height:85dvh}
    #call{max-height:60%}
    .tile,.tile .face{width:76px;height:76px}
    .tile.live{width:100%;height:170px}
    .row{gap:0 10px;padding:2px 10px}
    #ch .bar{gap:6px}
    #ch .bar button{width:48px}
    #ch .bar #call-leave{width:60px}
  }
  #ch.full{position:fixed;inset:0;left:0;transform:none;width:100%;height:100vh;height:100dvh;z-index:100;border:0;border-radius:0;margin:0}
  #ch.full>:not(#call):not(#chat-msg){display:none}
  #ch.full #chat-msg{position:absolute;top:8px;left:8px;z-index:3;background:#000c;border-radius:6px;padding:6px 10px}
  #ch.full #call{flex:1;max-height:none;min-height:0;display:flex;flex-direction:column;background:#202124;padding:12px;overflow:hidden}
  #tiles{flex:1;min-height:0;overflow-y:auto;display:grid;gap:12px;grid-template-columns:repeat(var(--cols,3),minmax(0,1fr));grid-auto-rows:minmax(130px,1fr)}
  .tile,.tile.live{width:auto;height:auto;background:#3c4043;border:3px solid transparent;border-radius:10px;display:flex;align-items:center;justify-content:center;overflow:hidden}
  .tile.talk{border-color:#8ab4f8}
  .tile .face{width:96px;height:96px;font-size:40px;border:0}
  .tile video,.tile.talk video{position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:0}
  .tile small{left:12px;right:12px;bottom:8px;text-align:left;font-size:13px;font-weight:600;color:#fff;text-shadow:0 1px 3px #000}
  .tile i{top:8px;right:8px;bottom:auto;background:#2028;width:30px;height:30px;line-height:30px;text-align:center}
  #ch .tile i svg{width:17px;height:17px}
  .tile .heart{position:absolute;left:65%;top:45%;color:#ff2d6f;font-size:34px;animation:rise 1.5s ease-out forwards}
  @keyframes rise{to{transform:translateY(-70px) scale(1.4);opacity:0}}
  .foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding-top:12px;font-size:14px;color:#fff}
  .foot .bar{margin:0;flex-wrap:wrap}
  #ch .bar button{width:44px;height:44px;border-radius:50%;background:#3c4043}
  #ch .bar button.off{background:#ea4335}
  #ch .bar button.used{background:#8ab4f8;color:#202124}
  #ch .bar #call-leave{width:64px;border-radius:99px;background:#ea4335}
  #ch .side-btn{width:auto;display:flex;align-items:center;gap:6px;padding:8px}
  @media (max-width:700px){
    #tiles{grid-template-columns:repeat(var(--phone,2),minmax(0,1fr));gap:8px}
    .tile .face{width:64px;height:64px;font-size:28px}
    .foot{justify-content:center}
    .foot>span{display:none}
    #ch .bar{gap:5px}
    #ch .bar button{width:40px;height:40px}
    #ch .bar #call-leave{width:52px}
  }
  /* same width as the page, centred icons, full-height tiles */
  #ch{left:0;transform:none;width:100%}
  #ch button{display:inline-flex;align-items:center;justify-content:center;padding:0}
  #ch.full{width:100%}
  #tiles{align-items:stretch;align-content:stretch;justify-content:stretch;grid-auto-rows:minmax(180px,1fr)}
  /* glass morphing call */
  #ch.full #call{position:relative;isolation:isolate;background:#12051f;overflow:hidden}
  #call::before{content:"";position:absolute;inset:-80px;z-index:-2;background:var(--me,none) center/cover;filter:blur(60px) saturate(170%);opacity:.6;animation:morphbg 18s ease-in-out infinite alternate}
  #call::after{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(circle at 20% 15%,#a855f766,transparent 50%),radial-gradient(circle at 80% 85%,#ec489955,transparent 50%),#0b031455}
  @keyframes morphbg{to{transform:scale(1.2) rotate(8deg)}}
  .tile,.tile.live{isolation:isolate;background:#ffffff14;border:1px solid #ffffff38;border-radius:26px;box-shadow:inset 0 1px 0 #ffffff40,0 12px 40px #0006}
  .tile::before{content:"";position:absolute;inset:-40px;z-index:-1;background:var(--pic,linear-gradient(135deg,#7c3aed,#db2777)) center/cover;filter:blur(34px) saturate(160%);opacity:.55}
  .tile::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(140deg,#ffffff26,#ffffff05 45%,#0000004d)}
  .tile.talk{border-color:#e9d5ff;box-shadow:0 0 34px #c084fccc,inset 0 0 24px #c084fc55}
  .tile .face{width:132px;height:132px;font-size:52px;border:3px solid #ffffffa6;box-shadow:0 0 0 8px #ffffff1a,0 14px 40px #0008}
  .tile small,#ch .tile small{left:50%;right:auto;bottom:14px;transform:translateX(-50%);max-width:88%;padding:6px 18px;border-radius:99px;background:#ffffff1f;border:1px solid #ffffff45;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);font:italic 700 16px Rajdhani,Inter,sans-serif;letter-spacing:.12em;text-align:center}
  .foot{background:#ffffff14;border:1px solid #ffffff2e;border-radius:28px;padding:10px 16px;margin-top:12px;-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px)}
  #ch .bar button{background:#ffffff1f;border:1px solid #ffffff33}
  #ch .bar button.off,#ch .bar #call-leave{background:#ea4335}
  #ch .bar button.used{background:#c4b5fd}
  @media (max-width:700px){.tile .face{width:84px;height:84px;font-size:34px}.tile small{font-size:13px}.foot{padding:8px}}
  .row.event{justify-content:center;align-items:center;gap:6px 12px;font-size:13px;color:#c4b5fd;text-align:center}
  #ch .event .join{background:#248a52;color:#fff;border-radius:99px;padding:7px 16px;font-weight:600}
  /* camera and shared screen are shown whole, in their own shape */
  .tile.cam video,.tile.screen video{object-fit:contain}
  .tile.mirror video{transform:scaleX(-1)}
  #ch{padding-left:230px}#ch.full{padding-left:0}
  #rooms{position:absolute;left:0;top:0;bottom:0;width:230px;overflow-y:auto;border-right:1px solid #3a3743;padding:8px}
  #rooms h3{margin:4px 8px 10px;font-size:20px;color:#fff}
  #ch #rooms button{display:flex;justify-content:flex-start;gap:10px;width:100%;padding:8px;border-radius:10px;text-align:left}
  #ch #rooms button{padding:12px 14px}
  #ch #rooms button.on{background:#3b2a55}
  #ch #rooms button.new::after{content:'●';color:#a855f7;margin-left:auto}
  #rooms .face{width:42px;height:42px}
  #title{margin-right:auto;align-self:center;color:#fff}
  #ring{position:fixed;inset:0;z-index:200;background:#111f;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;color:#fff;text-align:center}
  #ring button{border:0;border-radius:99px;padding:16px 30px;color:#fff;margin:0 14px;cursor:pointer;background:#1877f2}
  #ring button.no{background:#c93b45}
  @media (max-width:700px){#ch{padding-left:0}#rooms{position:static;width:auto;display:flex;flex:none;overflow-x:auto;border:0}#rooms h3{display:none}#ch #rooms button{width:auto;flex:none}}
  /* Messenger-style call cards */
  #ch .row.event{flex-direction:column;align-items:flex-start;gap:4px;margin-top:14px;text-align:left}
  #ch .row.event:hover{background:none}
  #ch .row.event.mine{align-items:flex-end}
  #ch .row.event.line,#ch .row.note{align-items:center;justify-content:center;font-size:12px;color:#96929f;text-align:center}
  #ch .event[data-divider]::before,#ch .note[data-divider]::before{align-self:stretch;flex-basis:auto}
  .sender{font-size:12px;color:#96929f;padding-left:6px}
  .ccard{width:230px;max-width:100%;background:#303033;border-radius:20px;padding:12px;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
  .chead{display:flex;align-items:center;gap:10px;text-align:left}
  .cicon{width:42px;height:42px;border-radius:50%;background:#7d8089;color:#fff;display:flex;align-items:center;justify-content:center;flex:none}
  .cicon.missed{background:#ff453a}.cicon.live{background:#31a24c}
  .chead b{display:block;color:#fff;font-size:15px}.chead small{display:block;color:#b0b0b6;font-size:13px}
  #ch .ccard .join{width:100%;margin-top:10px;padding:10px;border-radius:12px;background:#56565a;color:#fff;font-weight:700}
  #cmenu{position:fixed;inset:0;z-index:150;background:#000b;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px}
  #ch #cmenu .del-me{width:230px;justify-content:space-between;padding:14px 16px;border-radius:14px;background:#252527;color:#ff7a72;font-size:15px}
  </style>`);

  const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const I = {
    call: 'M5 4h4l2 5-3 2a12 12 0 005 5l2-3 5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z',
    cam: 'M3 7h12v10H3zM15 10l6-3v10l-6-3',
    mic: 'M9 6a3 3 0 016 0v5a3 3 0 01-6 0zM5 11a7 7 0 0014 0M12 18v3',
    deaf: 'M4 14v-2a8 8 0 0116 0v2M4 14h3v5H4zM17 14h3v5h-3z',
    screen: 'M3 4h18v12H3zM8 20h8M12 16v4',
    micoff: 'M9 6a3 3 0 016 0v5a3 3 0 01-6 0zM5 11a7 7 0 0014 0M12 18v3M4 4l16 16',
    heart: 'M12 20S4 15 4 9a4 4 0 018-1 4 4 0 018 1c0 6-8 11-8 11z', chat: 'M4 5h16v11H9l-5 4z',
    plus: 'M12 5v14M5 12h14', send: 'M4 12l16-8-6 16-3-6z'
  };
  const button = (id, name, label, extra = '') => `<button type="button" id="${id}" aria-label="${label}" title="${label}" ${extra}>${icon(I[name])}</button>`;

  document.querySelector('body > div').insertAdjacentHTML('beforeend', `<section id="ch"><nav id="rooms" aria-label="Chats"></nav>
    <div class="top"><b id="title"></b>${button('back', 'call', 'Return to call', 'hidden')}${button('top-call', 'call', 'Voice call')}${button('video-call', 'cam', 'Video call')}</div>
    <div id="call" hidden><div id="tiles"></div><button type="button" id="call-hear" hidden>Tap to hear</button>
      <div class="foot"><span><span id="clock"></span> | <span id="where"></span></span>
        <div class="bar">${button('call-mute', 'mic', 'Mute')}${button('cam', 'cam', 'Camera')}${button('screen', 'screen', 'Share screen')}${button('heart', 'heart', 'Send a heart')}${button('call-deaf', 'deaf', 'Deafen')}${button('call-leave', 'call', 'Leave call')}</div>
        <button type="button" id="to-chat" class="side-btn" aria-label="Open chat">${icon(I.chat)}<b id="people">1</b></button></div></div>
    <p id="call-info" role="status"></p>
    <div id="chat-log"></div>
    <p id="chat-msg" role="status"></p>
    <form id="chat-form">
      ${button('pick', 'plus', 'Send a photo')}<input id="photo" type="file" accept="image/*" hidden>
      <input id="chat-text" maxlength="1000" autocomplete="off" aria-label="Message" placeholder="Message">
      ${button('rec', 'mic', 'Record a voice message')}<button id="send" aria-label="Send" title="Send">${icon(I.send)}</button>
    </form><div id="call-audio" hidden></div></section>`);
  const $ = id => document.getElementById(id);
  let room = me.main_game;
  const picture = url => `url(${JSON.stringify(url)})`;
  if (me.avatar_url) $('call').style.setProperty('--me', picture(me.avatar_url));
  const log = $('chat-log'), seen = new Set(), files = () => sb.storage.from('chat');
  const note = t => $('chat-msg').textContent = t || '';
  const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || '', textContent: text || '' });
  const face = (name, url) => url ? Object.assign(el('img', 'face'), { src: url, alt: '' }) : el('span', 'face', bareTag(name).slice(0, 1).toUpperCase());

  const show = m => {
    if (seen.has(m.id) || m.game !== room) return;
    seen.add(m.id);
    if (m.kind === 'call' || m.kind === 'call_end') return showEvent(m);
    const mine = m.user_id === me.id, row = el('div', mine ? 'row mine' : 'row'), col = el('div', 'col');
    row.dataset.id = m.id;
    const when = new Date(m.created_at), who = el('div', 'who');
    who.append(el('b', '', m.name), el('time', '', when.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })));
    row.dataset.user = m.user_id;
    row.dataset.at = when.getTime();
    row.append(face(m.name, m.avatar));
    col.append(who);
    if (m.kind === 'text') col.append(el('div', 'bubble', m.body));
    else {
      const media = m.kind === 'image' ? Object.assign(el('img', 'photo'), { alt: 'Photo' }) : Object.assign(el('audio'), { controls: true, preload: 'metadata' });
      if (m.kind === 'image') media.onload = () => log.scrollTop = log.scrollHeight;
      col.append(media);
      files().createSignedUrl(m.path, 86400).then(({ data }) => { if (data) media.src = data.signedUrl; });
    }
    if (mine) {
      const del = Object.assign(el('button', 'del', 'Delete'), { type: 'button' });
      del.onclick = async () => {
        if (!confirm('Delete this message for everyone?')) return;
        if (m.path) {
          const { error } = await files().remove([m.path]);
          if (error) return note(error.message);
        }
        const { data, error } = await sb.from('chat').delete().eq('id', m.id).select();
        if (error || !data.length) return note(error?.message || 'Could not delete.');
        note(); row.remove();
      };
      who.append(del);
    }
    row.append(col);
    log.insertBefore(row, [...log.children].find(c => Number(c.dataset.id) > m.id) || null);
    log.scrollTop = log.scrollHeight;
  };
  // Call cards, styled like Messenger
  const hiddenKey = `hidden-calls:${me.id}`;
  const hiddenCalls = () => { try { return JSON.parse(localStorage.getItem(hiddenKey)) || []; } catch { return []; } };
  const callBack = video => {
    if (channel) return showCall(true);
    wantCamera = video; join();
  };
  const closeMenu = () => $('cmenu')?.remove();
  const openMenu = row => {
    closeMenu();
    const menu = Object.assign(el('div'), { id: 'cmenu', onclick: closeMenu });
    const card = row.querySelector('.ccard').cloneNode(true);
    card.querySelector('.join')?.remove();
    const del = Object.assign(el('button', 'del-me'), { type: 'button' });
    del.innerHTML = `<span>Delete for me</span>${icon('M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13')}`;
    del.onclick = () => {
      try { localStorage.setItem(hiddenKey, JSON.stringify([...hiddenCalls(), row.dataset.id].slice(-200))); } catch {}
      row.hidden = true; closeMenu(); tidy();
    };
    menu.append(card, del);
    $('ch').append(menu);
  };
  const showEvent = m => {
    const row = el('div', 'row event');
    Object.assign(row.dataset, { id: m.id, at: new Date(m.created_at).getTime(), user: '', kind: m.kind,
      type: m.body.startsWith('video') ? 'video' : 'voice', from: m.user_id, name: m.name, missed: m.body.endsWith('missed') ? '1' : '' });
    row.hidden = hiddenCalls().includes(String(m.id));
    let press;
    const cancel = () => clearTimeout(press);
    row.addEventListener('pointerdown', e => { if (e.target.closest('.ccard') && !e.target.closest('button')) press = setTimeout(() => openMenu(row), 500); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => row.addEventListener(n, cancel));
    row.addEventListener('contextmenu', e => { if (e.target.closest('.ccard')) { e.preventDefault(); cancel(); openMenu(row); } });
    log.insertBefore(row, [...log.children].find(c => Number(c.dataset.id) > m.id) || null);
    log.scrollTop = log.scrollHeight;
  };
  // 24 sec, 3 min 5 sec, 1 hr 12 min
  const lasted = total => {
    const t = Math.max(1, total), h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), sec = t % 60;
    return (h ? [h + ' hr', m && m + ' min'] : [m && m + ' min', sec && sec + ' sec']).filter(Boolean).join(' ');
  };
  // Draws each call from its "started" and "ended" records
  const paintCalls = () => {
    const calls = [...log.querySelectorAll('.event')], group = !room.startsWith('dm:');
    calls.forEach((row, i) => {
      const d = row.dataset, video = d.type === 'video', kind = video ? 'video' : 'audio';
      if (d.kind === 'call_end') {
        const paired = calls[i - 1]?.dataset.kind === 'call';
        row.classList.add('line');
        row.textContent = paired && !group ? '' : 'The call ended.';
        row.style.display = paired && !group ? 'none' : '';
        return;
      }
      const end = calls[i + 1]?.dataset.kind === 'call_end' ? calls[i + 1] : null;
      const live = !end && i === calls.length - 1, mine = d.from === me.id;
      const missed = !!end?.dataset.missed;
      const secs = end ? Math.round((end.dataset.at - d.at) / 1000) : 0;
      const time = new Date(+d.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      let title = `${group ? 'Group ' : ''}${kind} call`;
      title = title[0].toUpperCase() + title.slice(1);
      let detail = live ? 'Tap to join' : end ? lasted(secs) : time;
      if (missed) { title = mine ? title : `Missed ${group ? 'group ' : ''}${kind} call`;  }
      const red = missed && !mine;
      const path = red ? `${I.call}M15 4l5 5M20 4l-5 5` : live ? I.call : `${I.call}${mine ? 'M15 9l5-5M15 4h5v5' : 'M20 4l-5 5M15 4v5h5'}`;
      const head = el('div', 'chead'), badge = el('span', `cicon${red ? ' missed' : live ? ' live' : ''}`), words = el('div');
      badge.innerHTML = icon(path);
      words.append(el('b', '', title), el('small', '', detail));
      head.append(badge, words);
      const card = el('div', 'ccard'), button_ = Object.assign(el('button', 'join', live ? 'Join call' : 'Call back'), { type: 'button' });
      button_.onclick = () => callBack(video);
      card.append(head, button_);
      if (live) head.onclick = () => callBack(video);
      row.classList.toggle('mine', mine);
      row.replaceChildren(...(group && !mine ? [el('span', 'sender', d.name)] : []), card);
    });
  };
  // Date lines, and one header for messages sent close together
  const tidy = () => {
    paintCalls();
    let last;
    [...log.children].filter(r => !r.hidden && r.style.display !== 'none').forEach(r => {
      const day = new Date(+r.dataset.at).toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' });
      const newDay = !last || new Date(+last.dataset.at).toDateString() !== new Date(+r.dataset.at).toDateString();
      if (newDay) r.dataset.divider = day; else delete r.dataset.divider;
      r.classList.toggle('cont', !newDay && !!r.dataset.user && last.dataset.user === r.dataset.user && r.dataset.at - last.dataset.at < 300000);
      last = r;
    });
  };
  new MutationObserver(tidy).observe(log, { childList: true });
  const history = async () => {
    const { data, error } = await sb.from('chat').select('*').eq('game', room).order('id', { ascending: false }).limit(50);
    if (error) return note('Could not load chat. Check that chat.sql was run.');
    data.reverse().forEach(show);
  };
  sb.channel('chat-db').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat' }, e => incoming(e.new))
    .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'chat' }, e => log.querySelector(`[data-id="${Number(e.old.id)}"]`)?.remove())
    .subscribe(status => { if (status === 'SUBSCRIBED') history(); });

  const post = async row => {
    const { data, error } = await sb.from('chat').insert({ ...row, game: room }).select().single();
    note(error?.message);
    if (!error) show(data);
    return !error;
  };
  const sendFile = async (blob, kind, ext) => {
    note('Sending...');
    const path = `${room}/${me.id}/${crypto.randomUUID()}.${ext}`;
    const { error } = await files().upload(path, blob, { contentType: blob.type });
    if (error) return note(error.message);
    if (!await post({ kind, path, body: kind === 'image' ? 'Photo' : 'Voice message' })) await files().remove([path]);
  };
  $('chat-form').onsubmit = async e => {
    e.preventDefault();
    const body = $('chat-text').value.trim();
    if (body && await post({ body })) $('chat-text').value = '';
  };
  $('pick').onclick = () => $('photo').click();
  $('photo').onchange = async e => {
    const file = e.target.files[0]; e.target.value = '';
    if (!file) return;
    let img;
    try { img = await createImageBitmap(file); } catch { return note('That picture cannot be read.'); }
    const k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = img.width * k; c.height = img.height * k;
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    c.toBlob(b => sendFile(b, 'image', 'jpg'), 'image/jpeg', 0.85);
  };
  let recorder, starting = false;
  $('rec').onclick = async () => {
    if (recorder) return recorder.stop();
    if (starting) return;
    starting = true;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const type = ['audio/mp4;codecs=mp4a.40.2', 'audio/webm', 'audio/mp4', 'audio/ogg'].find(t => MediaRecorder.isTypeSupported(t));
      const parts = [], r = recorder = new MediaRecorder(stream, { mimeType: type });
      const limit = setTimeout(() => r.state === 'recording' && r.stop(), 120000);
      r.ondataavailable = e => parts.push(e.data);
      r.onstop = () => {
        clearTimeout(limit); stream.getTracks().forEach(t => t.stop()); recorder = null;
        $('rec').classList.remove('on');
        const mime = type.split(';')[0];
        sendFile(new Blob(parts, { type: mime }), 'audio', mime.split('/')[1]);
      };
      r.start();
      $('rec').classList.add('on'); note('Recording... tap the mic again to send.');
    } catch { note('Could not record. Allow microphone access.'); }
    starting = false;
  };

  // Voice call: audio goes directly between browsers, Supabase only introduces them
  const myId = crypto.randomUUID(), peers = new Map(), meters = new Map();
  let inCall = false, channel, mic, ctx, timer, video = null, source = '', muted = false, deaf = false;
  let raw;
  // Voice clean-up: cut low rumble, lift speech, even out loud and quiet voices
  const clarify = stream => {
    const node = (make, settings) => {
      const n = make.call(ctx);
      for (const [k, v] of Object.entries(settings)) k === 'type' ? n.type = v : n[k].value = v;
      return n;
    };
    const out = ctx.createMediaStreamDestination();
    ctx.createMediaStreamSource(stream)
      .connect(node(ctx.createBiquadFilter, { type: 'highpass', frequency: 100 }))
      .connect(node(ctx.createBiquadFilter, { type: 'peaking', frequency: 3000, Q: 1, gain: 3 }))
      .connect(node(ctx.createBiquadFilter, { type: 'lowpass', frequency: 9000 }))
      .connect(node(ctx.createDynamicsCompressor, { threshold: -24, knee: 20, ratio: 3, attack: 0.005, release: 0.2 }))
      .connect(out);
    return out.stream;
  };
  const send = (to, data) => channel.send({ type: 'broadcast', event: 'signal', payload: { from: myId, to, ...data } });
  const listen = (id, stream) => {
    const a = ctx.createAnalyser(); a.fftSize = 512;
    ctx.createMediaStreamSource(stream).connect(a);
    meters.set(id, a);
  };
  const pop = (id, emoji) => {
    const h = el('span', 'heart', sevgReactions.clean(emoji));
    $('tiles').querySelector(`[data-peer="${CSS.escape(id)}"]`)?.append(h);
    setTimeout(() => h.remove(), 1500);
  };
  sevgReactions($('heart'), emoji => {
    if (!channel) return;
    channel.send({ type: 'broadcast', event: 'heart', payload: { from: myId, emoji } });
    pop(myId, emoji);
  });
  const showCall = on => { $('call').hidden = !on; $('ch').classList.toggle('full', on); $('back').hidden = on; };
  $('to-chat').onclick = () => showCall(false);
  $('back').onclick = () => showCall(true);
  const talking = () => meters.forEach((a, id) => {
    const d = new Uint8Array(a.fftSize); a.getByteTimeDomainData(d);
    const loud = d.some(v => Math.abs(v - 128) > 8) && !(id === myId && muted);
    $('tiles').querySelector(`[data-peer="${CSS.escape(id)}"]`)?.classList.toggle('talk', loud);
  });
  const draw = () => {
    if (!channel) return;
    const people = Object.entries(channel.presenceState());
    $('tiles').replaceChildren(...people.map(([id, metas]) => {
      const p = metas.at(-1), tile = el('div', 'tile'), state = id === myId ? '' : peers.get(id)?.pc.connectionState;
      tile.dataset.peer = id;
      const sig = JSON.stringify([p.name, p.avatar, p.muted, p.video, state, source, (id === myId ? video : peers.get(id)?.video?.getVideoTracks()[0])?.id]);
      const old = $('tiles').querySelector(`[data-peer="${CSS.escape(id)}"]`);
      if (old?.dataset.sig === sig) return old;
      tile.dataset.sig = sig;
      if (p.avatar) tile.style.setProperty('--pic', picture(p.avatar));
      const stream = id === myId ? video && new MediaStream([video]) : peers.get(id)?.video;
      if (p.video && stream) {
        if (id === myId && source === 'cam') tile.classList.add('mirror'); // only my own preview
        tile.classList.add('live', p.video === 'screen' ? 'screen' : 'cam');
        tile.append(Object.assign(el('video'), { autoplay: true, muted: true, playsInline: true, srcObject: stream }));
      } else tile.append(face(p.name, p.avatar));
      if (p.muted) tile.append(Object.assign(el('i'), { innerHTML: icon(I.micoff) }));
      tile.append(el('small', '', `${p.name}${state && state !== 'connected' ? ' (connecting)' : ''}`));
      return tile;
    }));
    const n = people.length;
    $('tiles').style.setProperty('--cols', n < 2 ? 1 : n < 5 ? 2 : 3);
    $('tiles').style.setProperty('--phone', n < 3 ? 1 : 2);
    $('people').textContent = n;
  };
  const hear = () => peers.forEach(p => p.audio.play().then(() => $('call-hear').hidden = true).catch(() => {}));
  const offer = async (id, iceRestart) => {
    const { pc } = connect(id);
    if (!pc.getTransceivers().some(t => t.receiver.track.kind === 'video')) pc.addTransceiver(video || 'video', { direction: 'sendrecv' });
    await pc.setLocalDescription(await pc.createOffer({ iceRestart }));
    send(id, { sdp: pc.localDescription });
  };
  const drop = id => {
    const peer = peers.get(id); if (!peer) return;
    peer.pc.close(); peer.audio.remove(); peers.delete(id); meters.delete(id);
  };
  const connect = id => {
    if (peers.has(id)) return peers.get(id);
    const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, ...RELAY] });
    const audio = Object.assign(el('audio'), { autoplay: true, muted: deaf });
    $('call-audio').append(audio);
    const peer = { pc, audio, waiting: [], queue: Promise.resolve() };
    peers.set(id, peer);
    mic.getTracks().forEach(t => pc.addTrack(t, mic));
    pc.ontrack = e => {
      if (e.track.kind === 'video') { peer.video = new MediaStream([e.track]); return draw(); }
      if ('jitterBufferTarget' in e.receiver) e.receiver.jitterBufferTarget = 0;
      audio.srcObject = e.streams[0];
      audio.play().catch(() => $('call-hear').hidden = false);
      listen(id, e.streams[0]);
    };
    pc.onicecandidate = e => e.candidate && send(id, { ice: e.candidate });
    pc.onconnectionstatechange = () => {
      draw();
      if (pc.connectionState === 'connected') pc.getSenders().filter(x => x.track?.kind === 'audio').forEach(sender => {
        const settings = sender.getParameters();
        if (!settings.encodings?.length) return;
        settings.encodings[0].maxBitrate = 64000; // clearer voice
        sender.setParameters(settings).catch(() => {});
      });
      if (pc.connectionState !== 'failed') return;
      note('Could not connect to a teammate. This network may need the voice relay.');
      if (id > myId && !peer.retried) { peer.retried = true; offer(id, true); }
    };
    return peer;
  };
  const handle = ({ from, to, sdp, ice }) => {
    if (to !== myId || !mic) return;
    const peer = connect(from), { pc } = peer;
    peer.queue = peer.queue.then(async () => {
      if (sdp) {
        await pc.setRemoteDescription(sdp);
        for (const c of peer.waiting.splice(0)) await pc.addIceCandidate(c);
        if (sdp.type === 'offer') {
          const t = pc.getTransceivers().find(x => x.receiver.track.kind === 'video');
          if (t) { t.direction = 'sendrecv'; await t.sender.replaceTrack(video); }
          await pc.setLocalDescription(await pc.createAnswer());
          send(from, { sdp: pc.localDescription });
        }
      } else if (pc.remoteDescription) await pc.addIceCandidate(ice);
      else peer.waiting.push(ice);
    }).catch(err => console.warn(err));
  };
  const sync = () => {
    const ids = Object.keys(channel.presenceState());
    if (ids.length > 1) answered = true;
    [...peers.keys()].filter(id => !ids.includes(id)).forEach(drop);
    if (!inCall && ids.includes(myId)) {
      inCall = true;
      // "You joined the call." (shown on this screen only)
      const joined = el('div', 'row note', 'You joined the call.');
      Object.assign(joined.dataset, { at: Date.now(), user: '' });
      setTimeout(() => { log.append(joined); log.scrollTop = log.scrollHeight; }, 800);
      if (ids.length === 1) post({ kind: 'call', body: wantCamera ? 'video' : 'voice' }); // first one in starts the call
    }
    ids.filter(id => id > myId && !peers.has(id)).forEach(id => offer(id));
    draw();
  };
  const track = () => channel?.track({ name: me.gamer_tag, avatar: me.avatar_url, muted, video: video ? source : false });
  const setVideo = (next, from = '') => {
    if (video) { video.onended = null; video.stop(); }
    video = next; source = next ? from : '';
    peers.forEach(({ pc }) => pc.getTransceivers().find(t => t.receiver.track.kind === 'video')?.sender.replaceTrack(video));
    if (video) video.onended = () => setVideo(null);
    $('cam').classList.toggle('used', source === 'cam');
    $('screen').classList.toggle('used', source === 'screen');
    track(); draw();
  };
  const share = async (from, get) => {
    if (source === from) return setVideo(null);
    try {
      const next = (await get()).getVideoTracks()[0];
      if (channel) setVideo(next, from); else next.stop();
    } catch { note(from === 'cam' ? 'Could not open the camera.' : 'Screen sharing was not started.'); }
  };
  $('cam').onclick = () => share('cam', () => navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 24, max: 24 } } }).then(cam => window.filterCamera ? window.filterCamera(cam).catch(() => cam) : cam));
  $('screen').hidden = !navigator.mediaDevices.getDisplayMedia; // most phones cannot share the screen
  $('screen').onclick = () => share('screen', () => navigator.mediaDevices.getDisplayMedia({ video: true }));

  const toggles = () => {
    $('call-mute').classList.toggle('off', muted);
    $('call-mute').setAttribute('aria-label', muted ? 'Unmute' : 'Mute');
    $('call-deaf').classList.toggle('off', deaf);
    $('call-deaf').setAttribute('aria-label', deaf ? 'Undeafen' : 'Deafen');
  };
  const controls = on => {
    showCall(on); $('back').hidden = true;
    $('top-call').hidden = $('video-call').hidden = on;
  };
  const busy = on => $('top-call').disabled = $('video-call').disabled = on;
  const leave = async reason => {
    // The last person to leave ends the call
    if (!reason && inCall && channel && !Object.keys(channel.presenceState()).some(id => id !== myId)) {
      const started = [...log.querySelectorAll('.event')].at(-1);
      post({ kind: 'call_end', body: `${started?.dataset.type || 'voice'}${answered ? '' : ' missed'}` });
    }
    inCall = false;
    [...peers.keys()].forEach(drop); meters.clear(); clearInterval(timer);
    mic?.getTracks().forEach(t => t.stop()); raw?.getTracks().forEach(t => t.stop()); mic = raw = null;
    setVideo(null);
    ctx?.close(); ctx = null;
    if (channel) { const old = channel; channel = null; await sb.removeChannel(old); }
    muted = deaf = false; toggles(); controls(false); busy(false); $('call-hear').hidden = true;
    $('call-info').textContent = reason || '';
  };
  let wantCamera = false, answered = false;
  const join = async () => {
    answered = false; busy(true); $('call-info').textContent = 'Connecting...';
    ctx = new AudioContext();
    try { raw = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, voiceIsolation: true, channelCount: 1 } }); }
    catch { return leave('Allow microphone access to join the call.'); }
    await ctx.resume();
    try { mic = clarify(raw); } catch { mic = raw; }
    muted = deaf = false; toggles(); listen(myId, mic);
    await sb.realtime.setAuth();
    channel = sb.channel(`voice:${room}`, { config: { private: true, presence: { key: myId } } });
    channel.on('broadcast', { event: 'signal' }, e => handle(e.payload))
      .on('broadcast', { event: 'heart' }, e => pop(e.payload.from, e.payload.emoji))
      .on('presence', { event: 'sync' }, () => channel && sync())
      .subscribe(async status => {
        if (status === 'SUBSCRIBED') {
          controls(true);
          timer = setInterval(() => {
            talking();
            $('clock').textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
          }, 250);
          await track();
          if (wantCamera) $('cam').click();
          $('call-info').textContent = '';
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') leave('Could not join the call. Check that chat.sql was run.');
      });
  };
  // Chat list: the game group, then one private chat per member
  const { data: members, error: listError } = await sb.rpc('members');
  if (listError) note('Could not load members. Run dm.sql.');
  const dmRoom = id => 'dm:' + [me.id, id].sort().join(':');
  const chats = [{ room: me.main_game, name: 'SΞV7N GENERALS' },
    ...(members || []).filter(p => p.id !== me.id).map(p => ({ room: dmRoom(p.id), name: bareTag(p.gamer_tag) }))];
  const find = r => chats.find(c => c.room === r);
  const item = r => $('rooms').querySelector(`[data-room="${CSS.escape(r)}"]`);
  const openRoom = async r => {
    if (r !== room) {
      if (channel || inCall) await leave();
      room = r; seen.clear(); log.replaceChildren(); $('call-info').textContent = ''; note();
      history();
    }
    $('title').textContent = $('where').textContent = find(r)?.name || '';
    $('rooms').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.room === r));
    item(r)?.classList.remove('new');
    if ($('edit-group')) $('edit-group').hidden = r !== chats[0].room;
  };
  // Main group chat: its name and picture, which only admins can change
  const { data: group } = await sb.from('clan_chat').select('*').maybeSingle();
  if (group) chats[0].name = group.name;
  $('rooms').append(el('h3', '', 'Chats'), ...chats.map(c => {
    const b = Object.assign(el('button'), { type: 'button', onclick: () => openRoom(c.room) });
    b.dataset.room = c.room;
    b.append(el('span', '', c.name));
    return b;
  }));
  const paintGroup = url => item(chats[0].room).replaceChildren(face(chats[0].name, url), el('span', '', chats[0].name));
  paintGroup(group?.image_url);
  if (me.role === 'Admin' && group) {
    $('title').insertAdjacentHTML('afterend', '<button type="button" id="edit-group" aria-label="Edit group chat" title="Edit group chat">✎</button>');
    document.body.insertAdjacentHTML('beforeend', `<dialog id="group-box" class="rounded-2xl p-6 w-80 bg-[#120521] text-white border border-purple-500/50">
      <form id="group-form" class="space-y-3"><h2 class="font-display font-bold text-xl">Group chat profile</h2>
      <label class="block">Name<input name="title" required maxlength="40" class="w-full px-3 py-2 rounded bg-black/40"></label>
      <label class="block">Picture<input name="picture" type="file" accept="image/jpeg,image/png,image/webp" class="w-full"></label>
      <p id="group-msg" role="status" class="text-rose-300 text-sm"></p>
      <button class="w-full py-2 rounded bg-purple-600">Save</button>
      <button type="button" id="group-cancel" class="w-full text-purple-300">Cancel</button></form></dialog>`);
    $('edit-group').onclick = () => { $('group-form').elements.title.value = chats[0].name; $('group-msg').textContent = ''; $('group-box').showModal(); };
    $('group-cancel').onclick = () => $('group-box').close();
    $('group-form').onsubmit = async e => {
      e.preventDefault();
      const { title, picture: input } = e.target.elements, say = t => $('group-msg').textContent = t;
      const changes = { name: title.value.trim() }, file = input.files[0];
      if (!changes.name) return say('Enter a name.');
      say('Saving...');
      if (file) {
        let img;
        try { img = await createImageBitmap(file); } catch { return say('That picture cannot be read.'); }
        const side = Math.min(img.width, img.height), c = document.createElement('canvas');
        c.width = c.height = 512;
        c.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 512, 512);
        const blob = await new Promise(done => c.toBlob(done, 'image/jpeg', 0.9));
        const bucket = sb.storage.from('clan');
        const up = await bucket.upload('group', blob, { upsert: true, contentType: 'image/jpeg' });
        if (up.error) return say(up.error.message);
        changes.image_url = `${bucket.getPublicUrl('group').data.publicUrl}?v=${Date.now()}`;
      }
      const { data, error } = await sb.from('clan_chat').update(changes).eq('id', 1).select().single();
      if (error) return say(error.message);
      chats[0].name = data.name; group.image_url = data.image_url; paintGroup(data.image_url);
      openRoom(room); input.value = ''; $('group-box').close();
    };
  }
  openRoom(room); history();
  let ringing;
  const stopRing = () => { ringing?.remove(); ringing = null; };
  function incoming(m) {
    show(m);
    if (m.user_id === me.id) return;
    if (m.game !== room) item(m.game)?.classList.add('new');
    if (m.kind === 'call_end' && ringing?.dataset.room === m.game) stopRing();
    if (m.kind !== 'call' || channel || !find(m.game)) return;
    stopRing();
    const box = ringing = Object.assign(el('div'), { id: 'ring' });
    box.dataset.room = m.game;
    const yes = Object.assign(el('button', '', 'Accept'), { type: 'button' });
    const no = Object.assign(el('button', 'no', 'Decline'), { type: 'button' });
    yes.onclick = async () => { stopRing(); await openRoom(m.game); showCall(false); wantCamera = m.body === 'video'; join(); };
    no.onclick = stopRing;
    const actions = el('div'); actions.append(no, yes);
    box.append(face(m.name, m.avatar), el('h2', '', m.name), el('p', '', `Incoming ${m.body === 'video' ? 'video' : 'voice'} call · ${find(m.game).name}`), actions);
    document.body.append(box);
    setTimeout(() => ringing === box && stopRing(), 30000);
  }

  $('top-call').onclick = () => { wantCamera = false; join(); };
  $('video-call').onclick = () => { wantCamera = true; join(); };
  $('call-mute').onclick = () => {
    muted = !muted; mic.getAudioTracks()[0].enabled = !muted; toggles(); track();
  };
  $('call-deaf').onclick = () => { deaf = !deaf; peers.forEach(p => p.audio.muted = deaf); toggles(); };
  $('call-hear').onclick = hear;
  $('call-leave').onclick = () => leave();
})();
