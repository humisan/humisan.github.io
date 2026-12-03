import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const html = await readFile(new URL('out/index.html', root), 'utf8');
const serverHtml = await readFile(new URL('out/servers/index.html', root), 'utf8');
const linksHtml = await readFile(new URL('out/links/index.html', root), 'utf8');

test('the home poster exports its background and links directly to the music section', async () => {
  await access(new URL('out/night-street.webp', root));
  assert.match(html, /href="\/about\/#music"/);
  const about = await readFile(new URL('out/about/index.html', root), 'utf8');
  assert.match(about, /id="music"/);
});

test('the exported page presents the confirmed server names and roles without exposing individual plugins', () => {
  for (const value of ['GankMC', 'Owner / Founder', 'LzPvP', 'Admin', '日ノ本鯖', 'Dev', 'Java']) assert.ok(serverHtml.includes(value) || html.includes(value), `Missing public profile content: ${value}`);
  for (const value of ['HopperLimit', 'TownyDiscord', 'Towny-Discord']) assert.ok(!(html + serverHtml).includes(value), 'Individual plugin names must remain unpublished');
});

test('each same-page navigation destination exists in the static HTML', () => {
  for (const match of html.matchAll(/href="(?:\/)?#([^"\s]+)"/g)) {
    assert.ok(html.includes(`id="${match[1]}"`), `Broken navigation destination: ${match[1]}`);
  }
});

test('external links use HTTPS and protect the opener', () => {
  const links = [...linksHtml.matchAll(/<a\b[^>]*href="(https?:[^"\s]+)"[^>]*>/g)];
  assert.equal(links.length, 3);
  for (const [tag, href] of links) {
    assert.equal(new URL(href).protocol, 'https:');
    assert.match(tag, /rel="noopener noreferrer"/);
    assert.match(tag, /aria-label="[^"\s][^"]+"/);
  }
});

test('Japanese content, canonical URL, and social image exist without JavaScript', () => {
  assert.match(html, /<html[^>]*lang="ja"/);
  assert.match(html, /rel="canonical" href="https:\/\/hanyuu\.lol\/?"/);
  assert.match(html, /property="og:image" content="https:\/\/hanyuu\.lol\/profile-summer\.png"/);
  assert.equal([...html.matchAll(/<h1(?:\s|>)/g)].length, 1);
  assert.match(html, /alt="[^"]+"/);
});

test('all exported local scripts, stylesheets, and images exist', async () => {
  const assets = new Set([...html.matchAll(/(?:src|href)="(\/[^"?#]+\.(?:js|css|png))"/g)].map(match => match[1]));
  assert.ok(assets.size > 0);
  for (const asset of assets) await access(new URL(`out/${asset.slice(1)}`, root));
});

test('the static 404 page gives a route back home', async () => {
  const missing = await readFile(new URL('out/404.html', root), 'utf8');
  assert.ok(missing.includes('ページが見つかりません'));
  assert.match(missing, /href="\/"/);
});

test('the deploy workflow retains the domain and runs the regression checks', async () => {
  const cname = await readFile(new URL('CNAME', root), 'utf8');
  assert.equal(cname.trim(), 'hanyuu.lol');
  const workflow = await readFile(new URL('.github/workflows/deploy.yml', root), 'utf8');
  assert.match(workflow, /npm run typecheck/);
  assert.match(workflow, /npm test/);
  assert.match(workflow, /publish_dir: \.\/out/);
  assert.match(workflow, /cname: hanyuu\.lol/);
});


test('every separate page is exported with a matching canonical URL and a single primary heading', async () => {
  for (const page of ['about', 'servers', 'links', 'play', 'play/dino', 'play/rush', 'news']) {
    const content = await readFile(new URL(`out/${page}/index.html`, root), 'utf8');
    assert.ok(content.includes(`href="https://hanyuu.lol/${page}/"`));
    assert.equal([...content.matchAll(/<h1(?:\s|>)/g)].length, 1);
  }
});


test('link previews describe the current portfolio rather than the previous web-design profile', () => {
  assert.ok(html.includes('property="og:title" content="humisan | Java開発とMinecraftサーバー運営"'));
  assert.ok(html.includes('property="og:description" content="Javaでのプラグイン開発'));
  assert.ok(!html.includes('Creative developer exploring web design and code'));
  assert.ok(!html.includes('humisan - Developer'));
  assert.ok(html.includes('rel="icon" href="/profile-summer.png"'));
});


test('MUI styles are exported in the document head on every route', async () => {
  for (const route of ['', 'about/', 'servers/', 'links/', 'play/', 'play/dino/', 'play/rush/', 'news/']) {
    const content = await readFile(new URL(`out/${route}index.html`, root), 'utf8');
    const head = content.slice(0, content.indexOf('</head>'));
    assert.match(head, /data-emotion=/);
    assert.match(head, /@layer mui/);
    assert.ok(content.includes('MuiToggleButton-root'));
  }
});


test('the footer uses the chosen motto', () => {
  assert.ok(html.includes('STAY SHARP.'));
  assert.ok(!html.includes('また、ふらっと'));
  assert.ok(!html.includes('humisanのホームページ'));
});


test('news includes the requested renewal announcement and game routes are linked', async () => {
  const news = await readFile(new URL('out/news/index.html', root), 'utf8');
  const dino = await readFile(new URL('out/play/dino/index.html', root), 'utf8');
  const play = await readFile(new URL('out/play/index.html', root), 'utf8');
  assert.ok(news.includes('サイトリニューアル'));
  assert.ok(news.includes('dateTime="2026-10-12"') || news.includes('datetime="2026-10-12"'));
  for (const page of [play, dino]) {
    assert.ok(page.includes('href="/play/dino/"'));
    assert.ok(page.includes('href="/play/"'));
  }
});


test('all game pages explain registration and its deadline before playing', async () => {
  for (const page of ['play', 'play/dino', 'play/rush']) {
    const content = await readFile(new URL(`out/${page}/index.html`, root), 'utf8');
    assert.ok(content.includes('ゲーム終了後に公開名を入力して'));
    assert.ok(content.includes('登録は終了から約2分以内です'));
  }
});
