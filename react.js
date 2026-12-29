// Custom call reactions: tap one to send it, or type your own emoji to save it
(() => {
  const KEY = 'sevg-reactions', DEFAULTS = ['❤️', '😂', '🔥', '👏', '😮', '👍'];
  const first = text => {
    const t = String(text || '').trim();
    if (!t) return '';
    return window.Intl?.Segmenter ? [...new Intl.Segmenter().segment(t)][0].segment : [...t][0];
  };
  // Anything received from others is cut to one short character
  const clean = text => { const c = first(text); return c && c.length <= 16 ? c : '❤️'; };
  const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(s) ? s.slice(0, 4) : []; } catch { return []; } };
  const save = list => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {} };

  const style = document.createElement('style');
  style.textContent = `.react-tray{position:fixed;left:50%;transform:translateX(-50%);z-index:2147483647;display:flex;flex-wrap:wrap;justify-content:center;gap:4px;width:max-content;max-width:92vw;padding:8px;border-radius:22px;background:#1b0b2e;border:1px solid #a855f7}
  .react-tray[hidden]{display:none}
  .react-tray button,.react-tray input{width:40px;height:40px;border:0;border-radius:50%;background:#ffffff14;color:#fff;font-size:22px;text-align:center;padding:0}`;
  // Heavy blurs behind live video make phones lag, so they are switched off
  style.textContent += `#call::before{animation:none!important;filter:none!important;opacity:.25!important}
  .tile::before,.pt::before{filter:none!important;opacity:.2!important}
  #call *{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}`;
  document.head.append(style);

  window.sevgReactions = (button, pick) => {
    let custom = load(), last = 0;
    const tray = Object.assign(document.createElement('div'), { className: 'react-tray', hidden: true });
    const send = emoji => {
      if (Date.now() - last < 700) return;
      last = Date.now();
      pick(emoji);
      tray.hidden = true;
    };
    const paint = () => {
      const buttons = [...DEFAULTS, ...custom].map(e => Object.assign(document.createElement('button'), { type: 'button', textContent: e, onclick: () => send(e) }));
      const input = Object.assign(document.createElement('input'), { placeholder: '+', maxLength: 16 });
      input.setAttribute('aria-label', 'Type your own emoji');
      input.onchange = () => {
        const e = first(input.value);
        input.value = '';
        if (!e || e.length > 16) return;
        if (!DEFAULTS.includes(e)) { custom = [e, ...custom.filter(x => x !== e)].slice(0, 4); save(custom); paint(); }
        send(e);
      };
      tray.replaceChildren(...buttons, input);
    };
    paint();
    document.body.append(tray);
    button.setAttribute('aria-label', 'React');
    button.title = 'React';
    button.onclick = () => {
      tray.style.bottom = `${innerHeight - button.getBoundingClientRect().top + 10}px`;
      tray.hidden = !tray.hidden;
    };
    document.addEventListener('click', e => {
      if (!tray.contains(e.target) && !button.contains(e.target)) tray.hidden = true;
    });
    // Close the tray when the call screen goes away
    new MutationObserver(() => { if (!button.getClientRects().length) tray.hidden = true; })
      .observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
  };
  window.sevgReactions.clean = clean;
})();
