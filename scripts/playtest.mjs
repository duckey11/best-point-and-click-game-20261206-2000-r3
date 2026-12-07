// Playwright play-test for The Clockmaker's Last Cuckoo.
// Serves game/ over a local static server, drives the real canvas with
// real mouse clicks, and asserts the full puzzle chain, order enforcement,
// restart, mute, and zero page/console errors.
import { createRequire } from 'node:module';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire('/home/hatch/workspace/youtube-automation-agent/node_modules/');
const { chromium } = require('playwright');

const GAME_DIR = fileURLToPath(new URL('../game/', import.meta.url));
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };

const server = http.createServer(async (req, res) => {
  try {
    const path = req.url === '/' ? '/index.html' : req.url.split('?')[0];
    const data = await readFile(join(GAME_DIR, path));
    res.writeHead(200, { 'content-type': MIME[extname(path)] || 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404); res.end('not found');
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const base = `http://127.0.0.1:${port}/`;

const results = [];
function check(name, ok, extra = '') {
  results.push({ name, ok: !!ok, extra });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  (' + extra + ')' : ''}`);
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const pageErrors = [];
const consoleErrors = [];
page.on('pageerror', (e) => pageErrors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });

await page.goto(base, { waitUntil: 'load' });
await page.waitForTimeout(500);

const g = (expr) => page.evaluate(expr);
const dialog = () => g(`window.__game.dialogue()`);
const stage = () => g(`window.__game.state.stage`);
const inv = () => g(`window.__game.state.inventory.slice()`);
const box = await page.locator('#gameCanvas').boundingBox();
async function clickHotspot(id) {
  const h = await g(`window.__game.hotspots.find(h => h.id === '${id}')`);
  await page.mouse.click(box.x + h.x, box.y + h.y);
  await page.waitForTimeout(150);
}
async function selectItem(id) {
  await page.locator(`.invItem[data-item="${id}"]`).click();
  await page.waitForTimeout(120);
}

// 1. Page loads with the start overlay.
check('page loads, start overlay visible', await page.locator('#startOverlay').isVisible());
check('title names the game', (await page.title()).includes("Clockmaker"));
check('dialogue bar present at load', (await dialog()).length > 10);

// 2. Begin the game.
await page.locator('#btnStart').click();
await page.waitForTimeout(200);
check('start overlay hides after Click to begin', await page.locator('#startOverlay').isHidden());
check('opening Anselm line shows', (await dialog()).includes('11:58'));

// 3. Hover feedback: pointer cursor over a hotspot.
const oil = await g(`window.__game.hotspots.find(h => h.id === 'oilCan')`);
await page.mouse.move(box.x + oil.x, box.y + oil.y);
await page.waitForTimeout(120);
check('hover over oil can gives pointer cursor', await g(`document.getElementById('gameCanvas').style.cursor`) === 'pointer');

// 4. Take the oil can.
await clickHotspot('oilCan');
check('oil can picked up into inventory', (await inv()).includes('oil'));
check('inventory strip shows Oil Can', (await page.locator('#inventory').innerText()).includes('Oil Can'));

// 5. Order enforcement: drawer refuses without oil selected.
await clickHotspot('drawer');
check('drawer stays shut without oil selected', (await stage()) === 0 && (await dialog()).includes('stuck'));

// 6. Oil the drawer, then take the brass key.
await selectItem('oil');
await clickHotspot('drawer');
check('oiled drawer opens (stage 1)', (await stage()) === 1);
await clickHotspot('drawer');
check('brass key taken, inventory holds 2 items', (await inv()).length === 2 && (await inv()).includes('key'));
check('inventory strip shows Oil Can and Brass Key', (await page.locator('#inventory').innerText()).includes('Brass Key'));

// 7. Order enforcement: Pip refuses the key; clock refuses the key before Pip sings.
await selectItem('key');
await clickHotspot('pip');
check('Pip refuses the brass key', (await dialog()).includes('needs his voice'));
await clickHotspot('clock');
check('clock refuses the key before Pip sings', (await dialog()).includes('Not yet'));

// 8. Wind the music box, take the voice cog.
await clickHotspot('musicBox');
check('music box plays and opens', await g(`window.__game.state.boxPlayed`) === true);
await clickHotspot('musicBox');
check('voice cog taken', (await inv()).includes('cog'));

// 9. Give the cog to Pip.
await selectItem('cog');
await clickHotspot('pip');
check('Pip sings again (stage 2)', (await stage()) === 2 && (await dialog()).includes('sing'));
await clickHotspot('anselm');
check('Anselm dialogue remembers stage 2', (await dialog()).includes('Pip sings again'));

// 10. Notebook: three notes, revealed progressively.
await clickHotspot('notebook');
check('notebook panel opens with 3 notes at stage 2', await page.locator('#notesList li').count() === 3);
await page.locator('#btnCloseNotes').click();

// 11. Hint and mute.
await page.locator('#btnHint').click();
check('hint gives a stage-2 hint', (await dialog()).includes('brass key'));
await page.locator('#btnMute').click();
check('mute toggles to Off', (await page.locator('#btnMute').innerText()).includes('Off'));
await page.locator('#btnMute').click();
check('mute toggles back to On', (await page.locator('#btnMute').innerText()).includes('On'));

// 12. Free the clock with the key, ending panel appears.
await selectItem('key');
await clickHotspot('clock');
check('clock freed with key (stage 3)', (await stage()) === 3);
check('ending panel appears at stage 3', await page.locator('#endingPanel').isVisible());
check('ending panel offers 3 choices', await page.locator('#endingButtons button').count() === 3);

// 13. Turning the hands advances the time.
await clickHotspot('clock');
check('clock hands turn to 12:13', (await page.locator('#clockReadout').innerText()).includes('12:13'));

// 14. Ending 1: Ring in midnight.
await page.locator('#endMidnight').click();
await page.waitForTimeout(200);
check('midnight ending plays (stage 4)', await g(`window.__game.state.ending`) === 'midnight' && (await stage()) === 4);
check('midnight dialogue celebrates the festival', (await dialog()).includes('festival is saved'));
check('clock reads 12:00 after midnight ending', (await page.locator('#clockReadout').innerText()).includes('12:00'));

// 15. Restart resets everything.
await page.locator('#btnRestart').click();
await page.waitForTimeout(200);
check('restart resets stage, inventory and clock', (await stage()) === 0 && (await inv()).length === 0 && (await page.locator('#clockReadout').innerText()).includes('11:58'));

// 16. Ending 2: Strike thirteen (driven through the same handlers).
await g(`window.__game.start()`);
await g(`window.__game.clickHotspot('oilCan')`);
await g(`window.__game.selectItem('oil'); window.__game.clickHotspot('drawer')`);
await g(`window.__game.clickHotspot('drawer')`);
await g(`window.__game.selectItem('key'); window.__game.clickHotspot('musicBox')`);
await g(`window.__game.clickHotspot('musicBox')`);
await g(`window.__game.selectItem('cog'); window.__game.clickHotspot('pip')`);
await g(`window.__game.selectItem('key'); window.__game.clickHotspot('clock')`);
check('chain replays to stage 3 for ending 2', (await stage()) === 3);
await g(`window.__game.chooseEnding('thirteen')`);
check('thirteen ending plays', await g(`window.__game.state.ending`) === 'thirteen');
check('thirteen dialogue mentions thirteen strikes', (await dialog()).includes('Thirteen'));
check('clock reads 13:00 after thirteen ending', (await page.locator('#clockReadout').innerText()).includes('13:00'));

// 17. Ending 3: Let it rest.
await page.locator('#btnRestart').click();
await g(`window.__game.clickHotspot('oilCan')`);
await g(`window.__game.selectItem('oil'); window.__game.clickHotspot('drawer')`);
await g(`window.__game.clickHotspot('drawer')`);
await g(`window.__game.selectItem('key'); window.__game.clickHotspot('musicBox')`);
await g(`window.__game.clickHotspot('musicBox')`);
await g(`window.__game.selectItem('cog'); window.__game.clickHotspot('pip')`);
await g(`window.__game.selectItem('key'); window.__game.clickHotspot('clock')`);
await g(`window.__game.chooseEnding('rest')`);
check('rest ending plays', await g(`window.__game.state.ending`) === 'rest');
check('rest dialogue mentions tea', (await dialog()).includes('tea'));

// 18. No errors anywhere.
check('zero page errors', pageErrors.length === 0, pageErrors.join(' | '));
check('zero console errors', consoleErrors.length === 0, consoleErrors.join(' | '));

await browser.close();
server.close();
const passed = results.filter((r) => r.ok).length;
console.log(`\nPLAYTEST ${passed}/${results.length} PASS`);
process.exit(passed === results.length ? 0 : 1);
