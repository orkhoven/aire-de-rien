'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const base = 'https://orkhoven.github.io/aire-de-rien/air-de-rien/';
const manifest = JSON.parse(read('manifest.webmanifest'));

test('manifest and PNG icons resolve within the nested Pages scope', () => {
  assert.equal(new URL(manifest.start_url, base).href, base);
  assert.equal(new URL(manifest.scope, base).href, base);
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.lang, 'fr');
  for (const icon of manifest.icons) {
    const png = fs.readFileSync(path.join(root, icon.src));
    assert.equal(png.subarray(1,4).toString(), 'PNG');
    assert.equal(png.readUInt32BE(16) + 'x' + png.readUInt32BE(20), icon.sizes);
  }
  assert.ok(manifest.icons.some(i => i.purpose === 'maskable'));
  const html = read('index.html');
  assert.ok(html.includes('href="./manifest.webmanifest"'));
  assert.ok(html.includes('src="./pwa.js"'));
  assert.ok(html.includes('id="install-help"'));
  assert.ok(html.includes('id="offline-status"'));
  for (const label of ['Accueil', 'Forêts', 'Planète', 'Humanité', 'Culture', 'Accordéon', 'Jeux de mots', '70 ans']) {
    assert.ok(html.includes(label));
  }
  const script = html.match(/<script>\s*([\s\S]*?)<\/script>/)[1];
  new vm.Script(script); // Verify syntax of the actual published inline JS.
});

test('service worker precaches shell, updates from network and falls back offline', async () => {
  const events = {};
  const saved = new Map();
  const deleted = [];
  const response = label => ({ ok: true, status: 200, type: 'basic', label,
    clone() { return response(label); } });
  const shell = {
    async addAll(requests) {
      for (const request of requests) {
        assert.equal(request.cache, 'reload');
        saved.set(request.url, response('cached'));
      }
    },
    async match(url) { return saved.get(url); },
    async put(url, value) { saved.set(url, value); }
  };
  let network = true;
  let claimed = false;
  let skipped = false;
  const self = {
    registration: { scope: base },
    addEventListener(event, fn) { events[event] = fn; },
    async skipWaiting() { skipped = true; },
    clients: { async claim() { claimed = true; } }
  };
  const caches = {
    async open(key) { assert.equal(key, 'air-de-rien-shell-v1'); return shell; },
    async keys() { return ['unrelated-cache', 'air-de-rien-shell-v0', 'air-de-rien-shell-v1']; },
    async delete(key) { deleted.push(key); }
  };
  vm.runInNewContext(read('sw.js'), {
    self, caches, URL, Request, console,
    async fetch() { if (!network) throw Error('offline'); return response('fresh'); }
  });
  async function lifecycle(name) {
    let task;
    events[name]({ waitUntil(p) { task = p; } });
    await task;
  }
  await lifecycle('install');
  assert.equal(saved.size, 6);
  assert.ok(skipped);
  await lifecycle('activate');
  assert.ok(claimed);
  assert.deepEqual(deleted, ['air-de-rien-shell-v0']);
  async function get(url, mode='navigate', method='GET') {
    let task;
    events.fetch({request: {url, method, mode}, respondWith(p) {task = p;}});
    return task;
  }
  assert.equal((await get(base+'?utm_source=chatgpt.com')).label, 'fresh');
  network = false;
  assert.equal((await get(base+'?from=home-screen')).label, 'fresh');
  assert.equal((await get(base+'pwa.js','cors')).label,'cached');
  assert.equal(await get('https://icecast.radiofrance.fr/franceinter-midfi.mp3','cors'),undefined);
  assert.equal(await get('https://api.worldbank.org/v2/country','cors'),undefined);
  assert.equal(await get(base+'data/podcasts.json','cors'),undefined);
  assert.equal(await get(base,'navigate','POST'),undefined);
});

test('install button, manual instructions, offline status and installed display', async () => {
  const handlers = {};
  function element() {
    const events = {};
    return { hidden: true, open: false, events,
      addEventListener(type, fn) { events[type]=fn; },
      showModal() {this.open=true;},
      close() {this.open=false;}
    };
  }
  const elements = Object.fromEntries(['install-app','install-help','offline-status','close-install'].map(id=>[id,element()]));
  const standalone = element();
  standalone.matches = false;
  let registered = '';
  const navigator = { onLine:true, serviceWorker:{async register(url, options) {
    assert.equal(options.updateViaCache,'none'); registered=url;
  }}};
  const window = {matchMedia(){return standalone;},addEventListener(name,fn){handlers[name]=fn;}};
  vm.runInNewContext(read('pwa.js'),{window,navigator,document:{getElementById:id=>elements[id]},console});
  const button=elements['install-app'], help=elements['install-help'];
  assert.equal(button.hidden,false);
  await button.events.click();
  assert.equal(help.open,true);
  elements['close-install'].events.click();
  assert.equal(help.open,false);
  navigator.onLine=false; handlers.offline();
  assert.equal(elements['offline-status'].hidden,false);
  navigator.onLine=true; handlers.online();
  assert.equal(elements['offline-status'].hidden,true);
  await handlers.load();
  assert.equal(registered,'./sw.js');
  let prevented=false, prompted=false;
  handlers.beforeinstallprompt({preventDefault(){prevented=true;},async prompt(){prompted=true;},userChoice:Promise.resolve({outcome:'dismissed'})});
  assert.ok(prevented);
  await button.events.click();
  assert.ok(prompted);
  assert.equal(button.hidden,false);
  handlers.beforeinstallprompt({preventDefault(){},async prompt(){},userChoice:Promise.resolve({outcome:'accepted'})});
  await button.events.click();
  assert.equal(button.hidden,true);
  handlers.appinstalled();
  assert.equal(button.hidden,true);
});
