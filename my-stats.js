// Member page: each member edits their own stats for their clan game
(async () => {
  const me = await getProfile(); if (!me?.approved || me.role === 'Admin') return; // admins belong to no game
  document.querySelector('body > div').insertAdjacentHTML('beforeend', `<section class="glass-card rounded-2xl p-6">
  <h2 class="font-display font-bold text-xl text-white">My ${esc(me.main_game)} profile</h2>
  <dl id="my-view" class="grid grid-cols-2 sm:grid-cols-3 gap-3 my-4 text-sm"></dl>
  <details><summary class="cursor-pointer text-fuchsia-300 font-semibold">Edit my stats</summary>
  <form id="my-form" class="space-y-3 mt-3"><div id="my-fields" class="grid sm:grid-cols-2 gap-3"></div>
  <button class="w-full py-2 rounded bg-purple-600 text-white">Save stats</button></form></details>
  <p id="my-msg" role="status" class="text-sm text-fuchsia-300 mt-2"></p></section>`);
  const form = document.getElementById('my-form'), fields = document.getElementById('my-fields'), msg = document.getElementById('my-msg');
  let saved = me.game_stats?.[me.main_game] || {};
  const view = () => {
    const rows = Object.entries(saved).filter(([, v]) => v !== '');
    document.getElementById('my-view').innerHTML = rows.length
      ? rows.map(([k, v]) => `<div><dt class="text-purple-300 text-xs">${esc(k)}</dt><dd class="text-white break-words">${esc(v)}</dd></div>`).join('')
      : '<p class="col-span-full text-purple-300">No stats yet.</p>';
  };
  showGameFields(fields, me.main_game);
  fields.querySelectorAll('[data-label]').forEach(x => { if (saved[x.dataset.label] != null) x.value = saved[x.dataset.label]; });
  view();
  form.onsubmit = async e => {
    e.preventDefault(); msg.textContent = 'Saving...';
    const stats = Object.fromEntries([...fields.querySelectorAll('[data-label]')].map(x => [x.dataset.label, x.value.trim()]));
    const { error } = await sb.rpc('set_game_stats', { game: me.main_game, stats });
    if (error) return msg.textContent = 'Could not save. ' + error.message;
    saved = stats; view(); msg.textContent = 'Saved.';
  };
})();
