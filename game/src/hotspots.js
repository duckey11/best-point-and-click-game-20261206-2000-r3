// Hotspots: labelled, pulsing click targets on the painted scene.
// Coordinates are canvas pixels on the 1280x600 scene.
const HOTSPOTS = [
  { id: 'oilCan',   label: 'Oil Can',        x: 368, y: 372, r: 46 },
  { id: 'drawer',   label: 'Stuck Drawer',   x: 218, y: 478, r: 62 },
  { id: 'notebook', label: "Anselm's Notes", x: 150, y: 392, r: 42 },
  { id: 'anselm',   label: 'Anselm',         x: 545, y: 415, r: 88 },
  { id: 'mantel',   label: 'Mantel',         x: 505, y: 232, r: 52 },
  { id: 'musicBox', label: 'Music Box',      x: 622, y: 168, r: 56 },
  { id: 'pip',      label: 'Pip the Cuckoo', x: 800, y: 152, r: 52 },
  { id: 'teapot',   label: 'Teapot',         x: 928, y: 492, r: 44 },
  { id: 'clock',    label: 'Grandfather Clock', x: 1105, y: 205, r: 98 },
];

function hotspotAt(px, py) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    const dx = px - h.x, dy = py - h.y;
    if (dx * dx + dy * dy <= h.r * h.r) return h;
  }
  return null;
}

function hotspotById(id) {
  for (const h of HOTSPOTS) if (h.id === id) return h;
  return null;
}
