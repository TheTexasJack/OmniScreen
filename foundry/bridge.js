/* OMNISCREEN bridge, the Foundry side.  Loaded by Foundry as the "omniscreen" module.
   Runs only in the GM's browser.  Reads the current combat and posts a snapshot on the
   "omniscreen" BroadcastChannel, which the OMNISCREEN control page hears when both are
   open from the same address (http://localhost:30000).  Read-only: it never changes Foundry.

   Player-facing rule: a combatant that is hidden in the tracker, or whose token is hidden,
   is left out completely.  Its name and numbers never leave Foundry.

   The channel name must match OMS.CONFIG.sync.channel in js/config.js (the smoke test checks). */

const CHANNEL = 'omniscreen';
const DEBOUNCE_MS = 120;

let channel = null;
let timer = null;

function num(field) {
  if (!field || typeof field !== 'object') return null;
  return { value: Number(field.value) || 0, max: Number(field.max) || 0 };
}

function side(c) {
  // Lancer's combatant.disposition: 2 = player-owned friendly, 1 = friendly, 0 = neutral, -1 = hostile.
  const d = c.disposition;
  if (d >= 1) return 'friendly';
  if (d === 0) return 'neutral';
  return 'hostile';
}

function combatantInfo(c, combat) {
  const token = c.token;
  if (c.hidden || !token || token.hidden) return null;
  const actor = c.actor;
  if (!actor) return null;
  const sys = actor.system || {};
  const act = c.system && c.system.activations;
  return {
    key: token.actorLink ? 'a:' + c.actorId : 't:' + c.tokenId,
    name: token.name || c.name,
    actor: actor.name,
    type: actor.type,
    side: side(c),
    hp: num(sys.hp),
    heat: num(sys.heat),
    structure: num(sys.structure),
    stress: num(sys.stress),
    act: act ? { value: Number(act.value) || 0, max: Number(act.max) || 0 } : null,
    active: !!(combat.combatant && combat.combatant.id === c.id),
    defeated: !!c.isDefeated,
    statuses: Array.from(actor.statuses || [])
  };
}

function snapshot() {
  const combat = game.combat;
  const snap = { v: 1, module: game.modules.get('omniscreen')?.version || '', at: Date.now(),
    inCombat: false, round: 0, combatants: [] };
  if (!combat) return snap;
  snap.inCombat = !!combat.started;
  snap.round = combat.round || 0;
  for (const c of combat.combatants) {
    const info = combatantInfo(c, combat);
    if (info) snap.combatants.push(info);
  }
  return snap;
}

function send() {
  timer = null;
  if (!channel) return;
  try { channel.postMessage({ type: 'foundry', data: snapshot() }); }
  catch (e) { console.warn('OMNISCREEN bridge: could not send', e); }
}

function queue() {
  if (timer) clearTimeout(timer);
  timer = setTimeout(send, DEBOUNCE_MS);
}

Hooks.once('ready', () => {
  if (!game.user.isGM) return;
  channel = new BroadcastChannel(CHANNEL);
  // The control page asks every few seconds.  Answering keeps it fresh even if a hook is missed.
  channel.addEventListener('message', (ev) => { if (ev.data && ev.data.type === 'foundry?') queue(); });
  for (const hook of ['createCombat', 'updateCombat', 'deleteCombat', 'combatStart', 'combatRound', 'combatTurn',
    'createCombatant', 'updateCombatant', 'deleteCombatant', 'updateActor', 'updateToken',
    'createActiveEffect', 'updateActiveEffect', 'deleteActiveEffect', 'canvasReady']) {
    Hooks.on(hook, queue);
  }
  console.log('OMNISCREEN bridge: ready, sending on "' + CHANNEL + '"');
  queue();
});
