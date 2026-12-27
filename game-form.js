// Tryout questions for each game, used by both application forms
(() => {
  const list = s => s.split(',');
  const tiers = (names, divs) => names.split(',').flatMap(n => divs.split(' ').map(d => `${n} ${d}`));
  const ML = list('Warrior,Elite,Master,Grandmaster,Epic,Legend,Mythic,Mythical Honor,Mythical Glory,Mythical Immortal');
  const GAME = {
    'Mobile Legends': { id: 'ML ID (with server), e.g. 12345678 (1234)', name: 'ML username', ranks: ML, points: 'stars',
      roles: list('EXP Lane,Jungle,Mid Lane,Gold Lane,Roam') },
    'Valorant': { id: 'Riot ID (Name#TAG)', name: 'In-game username', points: 'RR',
      ranks: [...tiers('Iron,Bronze,Silver,Gold,Platinum,Diamond,Ascendant,Immortal', '1 2 3'), 'Radiant'],
      roles: list('Duelist,Initiator,Controller,Sentinel,Flex') },
    'CS2': { id: 'Steam profile link or friend code', name: 'Steam username', points: 'Premier rating',
      ranks: list('Unranked,Silver I,Silver II,Silver III,Silver IV,Silver Elite,Silver Elite Master,Gold Nova I,Gold Nova II,Gold Nova III,Gold Nova Master,Master Guardian I,Master Guardian II,Master Guardian Elite,Distinguished Master Guardian,Legendary Eagle,Legendary Eagle Master,Supreme Master First Class,Global Elite'),
      roles: list('Entry Fragger,AWPer,Rifler,Support,Lurker,In-Game Leader') },
    'Call of Duty': { id: 'Player UID', name: 'In-game username', points: 'rank points',
      ranks: list('Rookie,Veteran,Elite,Pro,Master,Grandmaster,Legendary'),
      roles: list('Slayer,Objective,Anchor,Sniper,Support') },
    'ROS Legacy': { id: 'ROS player ID', name: 'ROS username', points: 'rank points', ranks: null,
      roles: list('Rusher,Sniper,Support,Shot Caller,All-Rounder') }
  };
  const css = 'w-full mt-1 px-3 py-2 rounded-lg bg-[#120521] border border-purple-500/30 text-sm text-white';
  const wrap = (label, control) => `<label class="block text-xs text-purple-300">${label}${control}</label>`;
  const input = (label, extra = '', type = 'text') => wrap(label, `<input type="${type}" data-label="${label.split(',')[0]}" ${extra} class="${css}">`);
  const select = (label, options) => wrap(label, `<select data-label="${label}" required class="${css}"><option value="" disabled selected>Choose</option>${options.map(o => `<option>${o}</option>`).join('')}</select>`);
  window.showGameFields = (box, game) => {
    const g = GAME[game];
    if (!g) return box.innerHTML = '';
    const rank = label => g.ranks ? select(label, g.ranks) : input(label, 'maxlength="30" required');
    const points = label => input(label, 'min="0" max="99999"', 'number');
    box.innerHTML = [
      input(g.id, 'maxlength="80" required'), input(g.name, 'maxlength="30" required'), select('Main role', g.roles),
      rank('Current rank'), points(`Current ${g.points}`), rank('Highest rank'), points(`Highest ${g.points}`),
      input('Matches played', 'min="0" max="9999999"', 'number'), input('Win rate %', 'min="0" max="100" step="any"', 'number'),
      input(game === 'Mobile Legends' ? 'KDA' : 'K/D ratio', 'min="0" max="999" step="any"', 'number')
    ].join('');
  };
  window.gameAnswers = (box, about) => [...box.querySelectorAll('[data-label]')]
    .map(x => `${x.dataset.label}: ${x.value.trim() || '-'}`)
    .concat(`About: ${about.trim() || '-'}`).join('\n').slice(0, 1000);
})();
