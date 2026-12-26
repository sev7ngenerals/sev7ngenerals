// Every signed-in account: profile menu in the top bar (editing is on account.html)
(async () => {
  const p = await getProfile(); if (!p) return;
  const item = 'block w-full text-left px-3 py-2 rounded-lg text-[11px] font-bold uppercase tracking-widest text-purple-100 hover:bg-purple-700/40';
  const face = p.avatar_url
    ? `<img src="${esc(p.avatar_url)}" alt="" class="w-7 h-7 rounded-full object-cover">`
    : `<span class="w-7 h-7 rounded-full bg-purple-700 flex items-center justify-center">${esc(p.gamer_tag.slice(0, 1).toUpperCase())}</span>`;

  let menu = document.getElementById('user-menu'); // landing page already has one
  if (menu) {
    menu.querySelector('summary').insertAdjacentHTML('afterbegin', face);
    menu.querySelector('div').insertAdjacentHTML('afterbegin', `<a href="account.html" class="${item}">My account</a>`);
  } else {
    const bar = document.querySelector('header') || document.querySelector('body > div > div');
    const links = [['index.html', 'Landing page', true], ['admin.html', 'Admin page', p.role === 'Admin'],
      ['leader.html', 'Leader page', p.role !== 'User'], ['member.html', 'Member page', true], ['account.html', 'My account', true]];
    bar.lastElementChild.outerHTML = `<details id="user-menu" class="relative">
      <summary class="list-none cursor-pointer flex items-center gap-2 px-3 py-2 rounded-lg bg-purple-600/20 border border-purple-400/40 text-xs font-bold text-white">${face}<span>${esc(p.gamer_tag)}</span><span aria-hidden="true">▾</span></summary>
      <div class="absolute right-0 mt-2 w-44 p-2 rounded-xl bg-[#120521] border border-purple-500/40 shadow-xl">
        ${links.filter(l => l[2]).map(l => `<a href="${l[0]}" class="${item}">${l[1]}</a>`).join('')}
        <button type="button" onclick="logout()" class="${item}">Logout</button></div></details>`;
    // Glass top bar that scrolls away with the page
    Object.assign(bar.style, { position: 'relative', zIndex: '40', background: 'rgba(48,18,84,.35)', backdropFilter: 'blur(18px) saturate(160%)', webkitBackdropFilter: 'blur(18px) saturate(160%)', border: '1px solid rgba(233,213,255,.18)', borderRadius: '1.4rem', padding: '1rem' });
    menu = document.getElementById('user-menu');
  }
  document.addEventListener('click', e => { if (!menu.contains(e.target)) menu.open = false; });
})();
