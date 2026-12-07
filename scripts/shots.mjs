// Takes the 4 entry screenshots (1280x800 JPEG) from real renders of the
// game in Chromium: cover, music box open with cog, midnight clock, ending.
import { createRequire } from 'node:module';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire('/home/hatch/workspace/youtube-automation-agent/node_modules/');
const { chromium } = require('playwright');

const GAME_DIR = fileURLToPath(new URL('../game/', import.meta.url));
const SHOT_DIR = fileURLToPath(new URL('../screenshots/', import.meta.url));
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
const base = `http://127.0.0.1:${server.address().port}/`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(base, { waitUntil: 'load' });
await page.waitForTimeout(400);
const g = (expr) => page.evaluate(expr);
const box = await page.locator('#gameCanvas').boundingBox();
async function clickHotspot(id) {
  const h = await g(`window.__game.hotspots.find(h => h.id === '${id}')`);
  await page.mouse.click(box.x + h.x, box.y + h.y);
  await page.waitForTimeout(200);
}
async function shot(name) {
  await page.waitForTimeout(350);
  await page.screenshot({ path: join(SHOT_DIR, name), type: 'jpeg', quality: 82 });
  console.log('shot', name);
}

// 1-cover: workshop complete, Anselm + Pip + dialogue + inventory with oil can and brass key.
await page.locator('#btnStart').click();
await page.waitForTimeout(200);
await clickHotspot('oilCan');
await g(`window.__game.selectItem('oil'); window.__game.clickHotspot('drawer')`);
await page.waitForTimeout(200);
await clickHotspot('drawer');
await page.waitForTimeout(200);
await page.mouse.move(box.x + 1105, box.y + 205);
await shot('1-cover.jpg');

// 2-music box: wound open, voice cog gleaming inside.
await g(`window.__game.selectItem('key'); window.__game.clickHotspot('musicBox')`);
await page.waitForTimeout(400);
await shot('2-music-box.jpg');

// 3-midnight clock: Pip sings, clock freed, midnight ending, hands at 12:00.
await g(`window.__game.clickHotspot('musicBox')`);
await g(`window.__game.selectItem('cog'); window.__game.clickHotspot('pip')`);
await g(`window.__game.selectItem('key'); window.__game.clickHotspot('clock')`);
await g(`window.__game.chooseEnding('midnight')`);
await page.waitForTimeout(400);
await shot('3-midnight.jpg');

// 4-ending: the thirteen-strikes ending, a different final scene.
await page.locator('#btnRestart').click();
await g(`window.__game.clickHotspot('oilCan')`);
await g(`window.__game.selectItem('oil'); window.__game.clickHotspot('drawer')`);
await g(`window.__game.clickHotspot('drawer')`);
await g(`window.__game.selectItem('key'); window.__game.clickHotspot('musicBox')`);
await g(`window.__game.clickHotspot('musicBox')`);
await g(`window.__game.selectItem('cog'); window.__game.clickHotspot('pip')`);
await g(`window.__game.selectItem('key'); window.__game.clickHotspot('clock')`);
await g(`window.__game.chooseEnding('thirteen')`);
await page.waitForTimeout(400);
await shot('4-ending.jpg');

console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
server.close();
