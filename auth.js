// Shared by every page: Supabase connection, sign-in checks and name helpers
const sb = supabase.createClient('https://kutbdrxdhcgbefishgoj.supabase.co', 'sb_publishable_EAeMAM_fNUzqxb6W5L2Ypg_d0ptUYx1');

const GAMES = ['ROS Legacy', 'Valorant', 'Mobile Legends', 'CS2', 'Call of Duty'];

// Makes text safe to put inside HTML
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// "SΞVG | NAME" <-> "NAME"
const bareTag = v => String(v ?? '').replace(/^\s*S[ΞE]VG?\s*\|\s*/i, '').trim();
const clanTag = v => `SΞVG | ${bareTag(v).toUpperCase()}`;

// Turns a name box into capital letters while the person types
function capitals(input) {
  input.autocapitalize = 'characters';
  input.addEventListener('input', () => {
    const at = input.selectionStart;
    input.value = input.value.toUpperCase();
    input.setSelectionRange(at, at);
  });
}

const pageFor = role => role === 'Admin' ? 'admin.html' : role === 'Leader' ? 'leader.html' : 'member.html';

// The signed-in person's profile, or null
async function getProfile() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return null;
  const { data } = await sb.from('profiles').select('*').eq('id', session.user.id).maybeSingle();
  return data;
}

// Sends visitors who may not see a page somewhere else. No roles listed = any signed-in account
async function requireRole(...roles) {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) { location.href = 'login.html'; return null; }
  const { data: p, error } = await sb.from('profiles').select('*').eq('id', session.user.id).maybeSingle();
  if (error) return null; // weak connection: stay on this page
  if (!p) { await sb.auth.signOut({ scope: 'local' }); location.href = 'login.html'; return null; } // account was deleted
  if (roles.length && !roles.includes(p.role)) { location.href = pageFor(p.role); return null; }
  return p;
}

async function logout() {
  await sb.auth.signOut();
  location.href = 'login.html';
}

// Remembers a sign-in for the "Recent activity" list
async function logSignIn() {
  const ua = navigator.userAgent;
  const pick = list => (list.find(([re]) => re.test(ua)) || [])[1];
  const browser = pick([[/Edg/, 'Edge'], [/OPR/, 'Opera'], [/Firefox|FxiOS/, 'Firefox'], [/Chrome|CriOS/, 'Chrome'], [/Safari/, 'Safari']]) || 'a browser';
  const system = pick([[/Android/, 'Android'], [/iPhone|iPad/, 'iOS'], [/Windows/, 'Windows'], [/Mac/, 'Mac'], [/Linux/, 'Linux']]) || 'unknown device';
  const { data } = await sb.from('activity').insert({ device: `${browser} on ${system}` }).select('id').single();
  try { if (data) localStorage.setItem('sevg-signin', data.id); } catch {}
}
