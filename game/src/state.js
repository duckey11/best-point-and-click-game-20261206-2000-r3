// Game state: one object, plain data, no DOM. Stages run 0 to 4 in order.
function freshState() {
  return {
    started: false,
    stage: 0, // 0 stuck clock, 1 drawer open, 2 Pip sings, 3 clock free, 4 ended
    oilTaken: false,
    drawerOpen: false,
    keyTaken: false,
    boxPlayed: false,
    cogTaken: false,
    pipFixed: false,
    clockUnlocked: false,
    minutes: 718, // 11:58
    ending: null, // 'midnight' | 'thirteen' | 'rest'
    selectedItem: null, // 'oil' | 'key' | 'cog' | null
    muted: false,
    inventory: [], // item ids in pick-up order
    speaker: 'Anselm',
    dialogue: 'The old clock stopped at 11:58, two minutes to midnight, and only Pip's song can wake the town bells for the festival.',
  };
}

const ITEM_NAMES = { oil: 'Oil Can', key: 'Brass Key', cog: 'Voice Cog' };
const ITEM_GLYPHS = { oil: '\u{1F6E2}', key: '\u{1F511}', cog: '\u2699' };

function hasItem(state, id) { return state.inventory.indexOf(id) !== -1; }

function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

function clockText(state) {
  const total = state.minutes % (24 * 60);
  let h = Math.floor(total / 60);
  const m = total % 60;
  if (state.ending === 'thirteen') return 'Clock: 13:00';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return 'Clock: ' + h12 + ':' + String(m).padStart(2, '0');
}

// Anselm remembers the story: a different line at each stage.
function anselmLine(state) {
  if (state.stage >= 4) return 'Anselm: Whatever the clock says now, the workshop feels warm again.';
  if (state.stage === 3) return 'Anselm: The hands are free! Turn them, lad. Midnight is waiting.';
  if (state.stage === 2) return 'Anselm: Pip sings again! Now the clock, quick, before the festival bells.';
  if (state.stage === 1) return 'Anselm: The drawer! My brass key was in there all along. The music box needs it.';
  return 'Anselm: The clock stopped at 11:58. Pip lost his voice, and only his song wakes the town bells.';
}

function pipLine(state) {
  if (state.pipFixed) return 'Pip: *a bright little song, clear as a struck bell* Cuckoo! Cuckoo!';
  return 'Pip: *a sad little squeak, like a hinge that forgot how to sing*';
}

// Anselm's notebook: three notes, revealed one by one as puzzles are solved.
function visibleNotes(state) {
  const notes = [
    'Oil the drawer before you force it. A stuck drawer hides the brass key.',
  ];
  if (state.stage >= 1) notes.push('The brass key winds the music box. Inside the box sleeps the voice cog.');
  if (state.stage >= 2) notes.push('Give the voice cog to Pip. Then the same key frees the clock hands.');
  return notes;
}

function hintLine(state) {
  if (state.stage >= 3) return 'Anselm: Turn the hands to midnight, or past it, or let the old clock rest. Your call.';
  if (state.stage === 2) return 'Anselm: Pip sings! Now take the brass key to the grandfather clock.';
  if (state.stage === 1) return 'Anselm: Wind the music box on the mantel with the brass key.';
  if (state.oilTaken) return 'Anselm: Oil the stuck drawer on the workbench, lad.';
  return 'Anselm: Start with the oil can on the workbench. The drawer has been stuck for years.';
}
