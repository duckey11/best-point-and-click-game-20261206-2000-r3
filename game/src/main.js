// Main: wires the canvas, the dialogue bar, the inventory strip and the
// three-puzzle chain together. Click rules live here, nowhere else.
const state = freshState();
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
let hoverId = null;

const dialogNameEl = document.getElementById('dialogName');
const dialogTextEl = document.getElementById('dialogText');
const inventoryEl = document.getElementById('inventory');
const clockReadoutEl = document.getElementById('clockReadout');
const notesPanel = document.getElementById('notesPanel');
const notesListEl = document.getElementById('notesList');
const endingPanel = document.getElementById('endingPanel');

function say(speaker, text) {
  state.speaker = speaker;
  state.dialogue = text;
  dialogNameEl.textContent = speaker;
  dialogTextEl.textContent = text;
}

function renderInventory() {
  inventoryEl.innerHTML = '';
  if (state.inventory.length === 0) {
    const empty = document.createElement('span');
    empty.textContent = 'Empty for now.';
    empty.style.color = '#cbb27f';
    inventoryEl.appendChild(empty);
    return;
  }
  for (const id of state.inventory) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'invItem' + (state.selectedItem === id ? ' selected' : '');
    btn.dataset.item = id;
    const glyph = document.createElement('span');
    glyph.className = 'glyph';
    glyph.textContent = ITEM_GLYPHS[id];
    const name = document.createElement('span');
    name.textContent = ITEM_NAMES[id];
    btn.appendChild(glyph);
    btn.appendChild(name);
    btn.addEventListener('click', function () {
      state.selectedItem = state.selectedItem === id ? null : id;
      playClick(state);
      renderInventory();
    });
    inventoryEl.appendChild(btn);
  }
}

function renderNotes() {
  notesListEl.innerHTML = '';
  for (const note of visibleNotes(state)) {
    const li = document.createElement('li');
    li.textContent = note;
    notesListEl.appendChild(li);
  }
}

function renderChrome() {
  clockReadoutEl.textContent = clockText(state);
  endingPanel.hidden = !(state.stage === 3 && !state.ending);
  renderInventory();
  renderNotes();
}

function refuse(text) {
  playRefuse(state);
  say('Anselm', text);
}

// The puzzle chain. Every use of an item on a hotspot is decided here.
function clickHotspot(id) {
  if (!state.started || state.ending) return;
  const sel = state.selectedItem;
  if (id === 'oilCan') {
    if (!state.oilTaken) {
      state.oilTaken = true;
      giveItem(state, 'oil');
      playPickup(state);
      say('Anselm', 'Anselm: The oil can! A drop of this in the drawer and it will slide like new.');
    } else {
      say('Anselm', 'Anselm: The can is empty now, but it did its job.');
    }
  } else if (id === 'drawer') {
    if (!state.drawerOpen) {
      if (sel === 'oil') {
        state.drawerOpen = true;
        state.stage = 1;
        state.selectedItem = null;
        playDrawer(state);
        say('Anselm', 'Anselm: There! It slides open. Something brass is glinting inside.');
      } else if (sel) {
        refuse('Anselm: That will not open a stuck drawer. It needs oil, not ' + ITEM_NAMES[sel].toLowerCase() + '.');
      } else {
        say('Anselm', 'Anselm: The workbench drawer is stuck fast. It needs oil before it will move.');
      }
    } else if (!state.keyTaken) {
      state.keyTaken = true;
      giveItem(state, 'key');
      playPickup(state);
      say('Anselm', 'Anselm: My brass key! It winds the music box, and it fits the clock too.');
    } else {
      say('Anselm', 'Anselm: Empty now, except for sawdust and old memories.');
    }
  } else if (id === 'musicBox') {
    if (!state.boxPlayed) {
      if (sel === 'key') {
        state.boxPlayed = true;
        state.selectedItem = null;
        playMusicBox(state);
        say('Music Box', 'The little box plays a bright tune, and its lid swings open. A voice cog gleams inside.');
      } else if (sel) {
        refuse('Anselm: The music box will not sing for ' + ITEM_NAMES[sel].toLowerCase() + '. It wants its brass key.');
      } else {
        say('Anselm', 'Anselm: The music box on the mantel is silent. It needs winding with the brass key.');
      }
    } else if (!state.cogTaken) {
      state.cogTaken = true;
      giveItem(state, 'cog');
      playPickup(state);
      say('Anselm', 'Anselm: The voice cog! Take it to Pip, quick, before the song fades.');
    } else {
      playMusicBox(state);
      say('Music Box', 'The little box plays its tune again, soft and bright.');
    }
  } else if (id === 'pip') {
    if (state.pipFixed) {
      playCuckoo(state);
      say('Pip', pipLine(state));
    } else if (sel === 'cog') {
      state.pipFixed = true;
      state.stage = 2;
      state.selectedItem = null;
      state.inventory = state.inventory.filter(function (i) { return i !== 'cog'; });
      playCuckoo(state);
      say('Pip', 'Pip: *a bright little song, clear as a struck bell* Cuckoo! Cuckoo! Pip can sing again!');
    } else if (sel) {
      refuse('Anselm: Pip does not need ' + ITEM_NAMES[sel].toLowerCase() + '. He needs his voice back.');
    } else {
      say('Pip', pipLine(state));
    }
  } else if (id === 'clock') {
    if (!state.clockUnlocked) {
      if (sel === 'key' && !state.pipFixed) {
        refuse('Anselm: Not yet! Free the clock only after Pip can sing, or the bells will wake with no song.');
      } else if (sel === 'key') {
        state.clockUnlocked = true;
        state.stage = 3;
        state.selectedItem = null;
        playTick(state);
        say('Anselm', 'Anselm: The key turns! The hands are free at last. Choose what midnight shall be.');
      } else if (sel) {
        refuse('Anselm: The clock hands are stuck. Only the brass key can free them.');
      } else {
        say('Anselm', 'Anselm: The grandfather clock is stuck at 11:58. Its hands will not move by hand.');
      }
    } else {
      state.minutes = (state.minutes + 15) % (24 * 60);
      playTick(state);
      say('Anselm', 'Anselm: The hands turn... it is ' + clockText(state).replace('Clock: ', '') + ' now.');
    }
  } else if (id === 'mantel') {
    say('Anselm', 'Anselm: The mantel holds the music box and Pip. Everything in this room has a job tonight.');
  } else if (id === 'teapot') {
    say('Anselm', 'Anselm: The teapot is still warm. Whatever midnight brings, we will face it with tea.');
  } else if (id === 'notebook') {
    notesPanel.hidden = false;
    renderNotes();
    say('Anselm', 'Anselm: My notebook. Three notes, one for each step, if my memory holds.');
  } else if (id === 'anselm') {
    say('Anselm', anselmLine(state));
  }
  renderChrome();
}

function chooseEnding(kind) {
  if (state.stage !== 3 || state.ending) return;
  state.ending = kind;
  state.stage = 4;
  if (kind === 'midnight') {
    state.minutes = 720;
    playChime(state, 12);
    playCuckoo(state);
    say('Anselm', 'Anselm: Midnight! The clock strikes twelve, Pip sings, and the town bells answer. The festival is saved!');
  } else if (kind === 'thirteen') {
    playChime(state, 13);
    playCuckoo(state);
    say('Anselm', 'Anselm: Thirteen! The clock strikes thirteen, and the whole town wakes up confused, laughing, and wide awake.');
  } else {
    playMusicBox(state);
    say('Anselm', 'Anselm: Let it rest. We drink our tea by the lamp, and the festival waits one more year. Some nights are for quiet.');
  }
  renderChrome();
}

function restartGame() {
  const keepMuted = state.muted;
  const fresh = freshState();
  Object.keys(fresh).forEach(function (k) { state[k] = fresh[k]; });
  state.muted = keepMuted;
  state.started = true; // restart keeps the game begun, or clicks stop working
  notesPanel.hidden = true;
  document.getElementById('btnMute').textContent = state.muted ? 'Sound: Off' : 'Sound: On';
  say('Anselm', fresh.dialogue);
  renderChrome();
}

function canvasPos(evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (evt.clientX - rect.left) * (canvas.width / rect.width),
    y: (evt.clientY - rect.top) * (canvas.height / rect.height),
  };
}

canvas.addEventListener('mousemove', function (evt) {
  const p = canvasPos(evt);
  const h = hotspotAt(p.x, p.y);
  hoverId = h ? h.id : null;
  canvas.style.cursor = h ? 'pointer' : 'default';
  canvas.title = h ? h.label : '';
});

canvas.addEventListener('click', function (evt) {
  const p = canvasPos(evt);
  const h = hotspotAt(p.x, p.y);
  if (h) {
    playClick(state);
    clickHotspot(h.id);
  }
});

document.getElementById('btnStart').addEventListener('click', function () {
  state.started = true;
  document.getElementById('startOverlay').style.display = 'none';
  ensureAudio(state);
  playMusicBox(state);
  say('Anselm', anselmLine(state));
  renderChrome();
});

document.getElementById('btnMute').addEventListener('click', function () {
  state.muted = !state.muted;
  this.textContent = state.muted ? 'Sound: Off' : 'Sound: On';
});

document.getElementById('btnHint').addEventListener('click', function () {
  say('Anselm', hintLine(state));
});

document.getElementById('btnRestart').addEventListener('click', function () {
  restartGame();
});

document.getElementById('btnNotes').addEventListener('click', function () {
  notesPanel.hidden = !notesPanel.hidden;
  renderNotes();
});

document.getElementById('btnCloseNotes').addEventListener('click', function () {
  notesPanel.hidden = true;
});

document.getElementById('endMidnight').addEventListener('click', function () { chooseEnding('midnight'); });
document.getElementById('endThirteen').addEventListener('click', function () { chooseEnding('thirteen'); });
document.getElementById('endRest').addEventListener('click', function () { chooseEnding('rest'); });

document.addEventListener('keydown', function (evt) {
  if (evt.key === 'Escape') { state.selectedItem = null; renderInventory(); }
  if (evt.key === 'm' || evt.key === 'M') document.getElementById('btnMute').click();
  if (evt.key === 'h' || evt.key === 'H') document.getElementById('btnHint').click();
});

function frame(nowMs) {
  drawScene(ctx, state, hoverId, nowMs);
  requestAnimationFrame(frame);
}

renderChrome();
requestAnimationFrame(frame);

// Test hooks for the Playwright play-test. They drive the same handlers
// a player uses; they add no gameplay of their own.
window.__game = {
  state: state,
  hotspots: HOTSPOTS,
  start: function () { document.getElementById('btnStart').click(); },
  clickHotspot: clickHotspot,
  selectItem: function (id) {
    state.selectedItem = id;
    renderInventory();
  },
  chooseEnding: chooseEnding,
  restart: restartGame,
  dialogue: function () { return dialogTextEl.textContent; },
  speaker: function () { return dialogNameEl.textContent; },
};
