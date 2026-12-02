const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const payload = JSON.parse(fs.readFileSync('assets/data/reference.json', 'utf8'));
function load() {
  const values = new Map();
  const context = vm.createContext({ window: null, URL, AbortController, setTimeout, clearTimeout, Date, Map,
    localStorage: { getItem: key => values.get(key) || null, setItem: (key, value) => values.set(key, value) },
    fetch: async url => {
      if (url === 'assets/data/reference.json') return { ok: true, json: async () => payload };
      throw new Error('offline');
    } });
  context.window = context;
  for (const name of ['cache','api','categories']) vm.runInContext(fs.readFileSync(`assets/js/${name}.js`, 'utf8'), context);
  return context;
}

test('cópia original contém categorias completas, IDs reais e fonte fixada', () => {
  assert.equal(payload.sourceCommit, 'db826e26650c7a050b4074ba651242ed2a0b2f1b');
  for (const [key, count] of Object.entries({ people: 82, planets: 60, starships: 36, vehicles: 39, species: 37, films: 6 })) {
    assert.equal(payload.categories[key].length, count);
    assert.equal(new Set(payload.categories[key].map(record => record.url)).size, count);
  }
  assert.equal(payload.categories.people.find(record => record.url.endsWith('/17/')), undefined);
  const luke = payload.categories.people.find(record => record.url.endsWith('/1/'));
  assert.equal(luke.name, 'Luke Skywalker');
  assert.equal(luke.height, '172');
  assert.equal(luke.birth_year, '19BBY');
});
test('todos os campos dos modais e os relacionamentos da cópia são resolvíveis', () => {
  const { SW } = load();
  const urls = new Set(Object.values(payload.categories).flat().map(record => record.url));
  for (const [category, config] of Object.entries(SW.categories)) {
    for (const record of payload.categories[category]) {
      for (const key of Object.keys(config.fields)) assert.ok(key in record, `${category}: ${record.url} não tem ${key}`);
      for (const key of Object.keys(config.relations)) {
        assert.ok(key in record, `${category}: ${record.url} não tem ${key}`);
        for (const url of Array.isArray(record[key]) ? record[key] : [record[key]].filter(Boolean)) assert.ok(urls.has(url), `${record.url}: ${url}`);
      }
    }
  }
});
for (const category of ['people','planets','starships','vehicles']) {
  test(`${category}: sem API e sem cache, cópia local e relações funcionam`, async () => {
    const { SW } = load();
    const result = await SW.api.load(category);
    assert.equal(result.source, 'reference');
    assert.equal(result.data.length, payload.categories[category].length);
    assert.equal(SW.api.referenceMode, true);
    assert.equal(SW.cache.read(category), null, 'A cópia não se passa por resposta ao vivo no cache');
    const first = result.data[0];
    for (const field of Object.keys(SW.categories[category].relations)) {
      for (const url of Array.isArray(first[field]) ? first[field] : [first[field]].filter(Boolean)) assert.equal(typeof await SW.api.relation(url), 'string');
    }
  });
}
test('falha também na cópia mantém o estado de erro em vez de inventar dados', async () => {
  const context = load();
  context.fetch = async () => { throw new Error('offline'); };
  await assert.rejects(context.SW.api.load('people'), /offline/);
});
