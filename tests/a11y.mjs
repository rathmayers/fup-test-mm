/**
 * Prüft den fertigen Build in einem echten Browser: axe-core (WCAG 2.2 AA + Best Practices),
 * seitliches Scrollen, Tastaturbedienung und interne Links.
 * Aufruf: npm run build && npm run test:a11y
 * Einmalig vorher: npx playwright install chromium
 */
import { chromium } from 'playwright';
import { createRequire } from 'node:module';
import { preview } from 'astro';
import { mkdir } from 'node:fs/promises';

const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const SEITEN = ['/', '/leistungen/', '/branchen/', '/experten/', '/ueber-uns/', '/partner-werden/', '/vermittler/', '/kontakt/', '/impressum/', '/datenschutz/', '/404.html'];
const GROESSEN = [[320, 640], [375, 667], [768, 1024], [844, 390], [1024, 768], [1239, 800], [1240, 800], [1280, 800], [1920, 1080]];
const fehler = [];
const pruefe = (ok, text) => { console.log(`${ok ? 'ok    ' : 'FEHLER'} ${text}`); if (!ok) fehler.push(text); };

const server = await preview({ root: process.cwd(), logLevel: 'error', server: { port: 4399 } });
const basis = `http://localhost:${server.port ?? 4399}`;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
const seite = await browser.newPage();
seite.on('pageerror', (e) => fehler.push(`JavaScript: ${e.message}`));
const fremd = new Set();
seite.on('request', (r) => { if (!r.url().startsWith(basis) && !r.url().startsWith('data:')) fremd.add(r.url()); });
const axeLauf = async (name) => {
  await seite.addScriptTag({ path: axe });
  const { violations } = await seite.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }));
  pruefe(!violations.length, `axe ${name}: ${violations.map((v) => `${v.id} (${v.nodes.length}) ${v.nodes[0].target}`).join('; ') || 'keine Verstöße'}`);
};
const bereit = () => seite.waitForSelector('html[data-reinhold-bereit]');

const links = new Set();
for (const ci of ['kupfer', 'klassisch', 'modern']) for (const s of SEITEN) {
  await seite.setViewportSize({ width: 1280, height: 800 });
  await seite.goto(`${basis}${s}?ci=${ci}`);
  await axeLauf(`${ci} ${s} 1280 px`);
  for (const l of await seite.$$eval('a[href^="/"]', (a) => a.map((x) => x.getAttribute('href')))) links.add(l);
  const zuBreit = [];
  for (const [width, height] of GROESSEN) {
    await seite.setViewportSize({ width, height });
    const b = await seite.evaluate(() => document.documentElement.scrollWidth);
    if (b > width) zuBreit.push(`${width}→${b}`);
  }
  pruefe(!zuBreit.length, `kein seitliches Scrollen ${ci} ${s} ${zuBreit}`);
  await seite.setViewportSize({ width: 320, height: 640 });
  await axeLauf(`${ci} ${s} 320 px`);
}

const tot = [];
for (const l of links) {
  const [pfad, anker] = l.split('#');
  const r = await seite.request.get(basis + pfad);
  if (!r.ok() || (anker && !(await r.text()).includes(`id="${anker}"`))) tot.push(l);
}
pruefe(!tot.length, `${links.size} interne Links und Anker ${tot}`);

// Bedienung in allen Gestaltungen
for (const ci of ['kupfer', 'klassisch', 'modern']) {
await seite.goto(`${basis}/?ci=${ci}`);
pruefe((await seite.getAttribute('[data-ci-wahl][aria-pressed=true]', 'data-ci-wahl')) === ci, `Umschalter zeigt ${ci}`);

await seite.setViewportSize({ width: 1240, height: 800 });
const reihe = await seite.$eval('header nav', (n) => n.scrollWidth <= n.clientWidth && [...n.querySelectorAll('a')].every((a) => a.offsetHeight < 60));
pruefe(reihe, 'volles Menü passt bei 1240 px in eine Zeile');

// Mobiles Menü per Tastatur
await seite.setViewportSize({ width: 390, height: 800 });
await seite.goto(basis);
await seite.keyboard.press('Tab');
pruefe((await seite.evaluate(() => document.activeElement.textContent)) === 'Zum Inhalt springen', 'Sprunglink ist das erste Ziel');
await seite.focus('#menue-knopf');
await seite.keyboard.press('Enter');
pruefe(await seite.isVisible('#menue-mobil'), 'mobiles Menü öffnet mit Enter');
await axeLauf(`${ci} mobiles Menü offen`);
await seite.keyboard.press('Tab');
await seite.keyboard.press('Escape');
pruefe(!(await seite.isVisible('#menue-mobil')) && (await seite.evaluate(() => document.activeElement.id)) === 'menue-knopf', 'Escape schließt das Menü, Fokus kehrt zurück');

// Reinhold per Tastatur
for (const [width, height] of [[1280, 800], [320, 640]]) {
  await seite.setViewportSize({ width, height });
  await seite.goto(basis);
  await bereit();
  await seite.focus('#anliegen');
  const kontur = await seite.evaluate(() => getComputedStyle(document.activeElement).outlineWidth);
  pruefe(parseFloat(kontur) >= 2.5, `Eingabefeld zeigt Fokus (${kontur})`);
  await seite.keyboard.type('Interim CFO für Sanierung');
  await seite.keyboard.press('Enter');
  await seite.waitForSelector('dialog[open] ol li');
  await axeLauf(`${ci} Reinhold offen ${width} px`);
  await seite.keyboard.press('Escape');
  pruefe(!(await seite.isVisible('dialog')) && (await seite.evaluate(() => document.activeElement.id)) === 'anliegen', `Escape schließt Reinhold, Fokus kehrt zurück (${width} px)`);
}

// Formular
await seite.goto(basis + '/kontakt/');
await seite.click('#anfrage button');
pruefe((await seite.$$('[aria-invalid=true]')).length === 5, 'leeres Formular meldet 5 Pflichtfelder');
await axeLauf(`${ci} Kontakt mit Fehlern`);
await seite.fill('#anliegen-text', 'Test'); await seite.fill('#name', 'Test'); await seite.fill('#firma', 'Test'); await seite.fill('#email', 'test@example.com'); await seite.check('#einwilligung');
await seite.click('#anfrage button');
pruefe((await seite.textContent('#meldung')).length > 20, 'Formular gibt Rückmeldung');

}

// Bewegung in „modern“: läuft im fertigen Build und entfällt bei „Bewegung reduzieren“
await seite.setViewportSize({ width: 375, height: 740 });
for (const [reducedMotion, erwartet] of [['no-preference', true], ['reduce', false]]) {
  await seite.emulateMedia({ reducedMotion });
  await seite.goto(`${basis}/?ci=modern`);
  const namen = await seite.evaluate(() => ['.logoring-scrollen .logoring-bogen', '.einlauf > li'].map((s) => getComputedStyle(document.querySelector(s))).map((c) => c.animationName !== 'none' && c.animationTimeline !== 'auto'));
  pruefe(namen.every((x) => x === erwartet), `Bewegung ${reducedMotion}: ${erwartet ? 'aktiv' : 'aus'}`);
}
// Der Bogen muss beim Scrollen wirklich ankommen: unten im Bild offen, in der Bildmitte geschlossen
await seite.emulateMedia({ reducedMotion: 'no-preference' });
await seite.goto(`${basis}/?ci=modern`);
const versatz = async (anteil) => {
  await seite.evaluate((a) => {
    const r = document.querySelector('.logoring-scrollen').getBoundingClientRect();
    window.scrollTo({ top: scrollY + r.top + r.height / 2 - innerHeight * a, behavior: 'instant' });
  }, anteil);
  await seite.waitForTimeout(200);
  return seite.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('.logoring-scrollen .logoring-bogen')).transform).m41);
};
const [offen, zu] = [await versatz(0.95), await versatz(0.45)];
pruefe(offen > 300 && Math.abs(zu) < 1, `Ring schließt sich beim Scrollen (${Math.round(offen)} → ${Math.round(zu)})`);
await seite.emulateMedia({ reducedMotion: null });

// Expertensuche
await seite.goto(basis + '/experten/?suche=Automotive');
await seite.waitForFunction(() => !document.querySelector('[role=status]').textContent.startsWith('56 '));
console.log('       Suche Automotive:', await seite.textContent('[role=status]'));
// Filter und Suche mehrfach wechseln: keine Person darf doppelt erscheinen, Zahl und Karten müssen passen.
await seite.goto(basis + '/experten/'); await bereit();
const doppelt = [];
for (const f of ['Finance', 'IT', 'Alle', 'Vertrieb', 'Alle']) {
  await seite.getByRole('button', { name: f, exact: true }).click();
  const namen = await seite.$$eval('main li h3', (h) => h.map((x) => x.textContent));
  if (new Set(namen).size !== namen.length || !(await seite.textContent('[role=status]')).startsWith(`${namen.length} `)) doppelt.push(f);
}
pruefe(!doppelt.length, `keine doppelten Profile ${doppelt}`);
for (const f of ['Finance', 'IT']) {
  await seite.goto(basis + '/experten/'); await bereit();
  await seite.getByRole('button', { name: f, exact: true }).click();
  console.log(`       Filter ${f}:`, await seite.textContent('[role=status]'));
}

pruefe(!fremd.size, `keine Anfragen an fremde Server ${[...fremd]}`);
if (process.env.BILDER) {
  await mkdir(process.env.BILDER, { recursive: true });
  for (const ci of ['kupfer', 'klassisch', 'modern']) {
    for (const [s, n] of [['/', 'start'], ['/leistungen/', 'leistungen'], ['/experten/', 'experten'], ['/kontakt/', 'kontakt']])
      for (const w of [1280, 375]) {
        await seite.setViewportSize({ width: w, height: 800 });
        await seite.goto(`${basis}${s}?ci=${ci}`);
        await seite.waitForTimeout(400);
        await seite.screenshot({ path: `${process.env.BILDER}/${ci}-${n}-${w}.png`, fullPage: true });
      }
    await seite.setViewportSize({ width: 1280, height: 800 });
    await seite.goto(basis);
    await bereit();
    await seite.click('a[data-reinhold]');
    await seite.waitForSelector('dialog[open] ol li');
    await seite.waitForTimeout(400);
    await seite.screenshot({ path: `${process.env.BILDER}/${ci}-reinhold.png` });
  }
}
await browser.close();
await server.stop();
console.log(fehler.length ? `\n${fehler.length} Fehler` : '\nAlles bestanden');
process.exit(fehler.length ? 1 : 0);
