window.SW = window.SW || {};
SW.api = {
  base: 'https://swapi.dev/api/',
  related: new Map(),
  pendingRelations: new Map(),
  referencePromise: null,
  referenceMode: false,
  networkUnavailable: false,
  // Somente URLs da SWAPI são consultadas, sempre usando HTTPS.
  safeUrl(value) {
    const url = new URL(value, this.base);
    if (!['http:', 'https:'].includes(url.protocol) || url.hostname !== 'swapi.dev' || !url.pathname.startsWith('/api/') || url.username || url.password || url.port) {
      throw new Error('Endereço da API inválido.');
    }
    url.protocol = 'https:';
    return url.href;
  },
  recordUrl(category, record) {
    const url = this.safeUrl(record.url);
    if (!new URL(url).pathname.match(new RegExp('^/api/' + category + '/\\d+/?$'))) {
      throw new Error('Registro de categoria inesperada.');
    }
    return url;
  },
  async request(url) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(this.safeUrl(url), { signal: controller.signal });
      if (!response.ok) throw new Error(`A SWAPI respondeu com status ${response.status}.`);
      return await response.json();
    } finally { clearTimeout(timeout); }
  },
  async reference() {
    if (!this.referencePromise) {
      this.referencePromise = (async () => {
        const response = await fetch('assets/data/reference.json');
        if (!response.ok) throw new Error('Cópia de consulta indisponível.');
        const payload = await response.json();
        if (!payload.categories || !Array.isArray(payload.categories.people)) throw new Error('Cópia de consulta inválida.');
        return payload;
      })().catch(error => { this.referencePromise = null; throw error; });
    }
    return this.referencePromise;
  },
  async referenceRelation(key) {
    const payload = await this.reference();
    const match = new URL(key).pathname.match(/^\/api\/(people|planets|starships|vehicles|films|species)\/(\d+)\/?$/);
    if (!match) throw new Error('Relacionamento inválido.');
    const item = payload.categories[match[1]]?.find(record => this.safeUrl(record.url) === key);
    if (!item) throw new Error('Relacionamento ausente na cópia.');
    return item.name || item.title;
  },
  async all(category, onProgress) {
    let next = this.base + category + '/';
    const records = [];
    let expectedCount;
    const visited = new Set();
    const recordUrls = new Set();
    while (next) {
      next = this.safeUrl(next);
      if (visited.has(next)) throw new Error('Paginação repetida na API.');
      visited.add(next);
      const page = await this.request(next);
      if (!Array.isArray(page.results) || !page.results.every(item => item && typeof item.name === 'string' && typeof item.url === 'string')) {
        throw new Error('Resposta inesperada da SWAPI.');
      }
      if (Number.isInteger(page.count) && page.count >= 0) expectedCount = page.count;
      if (page.next != null && (typeof page.next !== 'string' || !page.next)) {
        throw new Error('Próxima página inválida.');
      }
      for (const record of page.results) {
        const recordUrl = this.recordUrl(category, record);
        if (recordUrls.has(recordUrl)) throw new Error('Registro repetido na paginação.');
        recordUrls.add(recordUrl);
        records.push(record);
      }
      onProgress?.(records.length, page.count);
      next = page.next;
    }
    if (expectedCount !== undefined && records.length !== expectedCount) {
      throw new Error('Listagem incompleta da SWAPI.');
    }
    return records;
  },
  async load(category, onProgress, { force = false } = {}) {
    this.referenceMode = false;
    this.networkUnavailable = false;
    let cached = SW.cache.read(category);
    if (cached) {
      try {
        const urls = cached.data.map(record => this.recordUrl(category, record));
        if (new Set(urls).size !== urls.length) cached = null;
      } catch { cached = null; }
    }
    if (cached?.fresh && !force) return { data: cached.data, source: 'cache' };
    try {
      const data = await this.all(category, onProgress);
      const saved = SW.cache.write(category, data);
      return { data, source: saved ? 'api' : 'memory' };
    } catch (error) {
      this.networkUnavailable = true;
      if (cached) return { data: cached.data, source: 'stale' };
      try {
        const payload = await this.reference();
        const data = payload.categories[category];
        if (!Array.isArray(data) || !data.length) throw new Error('Categoria ausente na cópia.');
        const urls = data.map(record => this.recordUrl(category, record));
        if (new Set(urls).size !== urls.length) throw new Error('Cópia duplicada.');
        this.referenceMode = true;
        return { data, source: 'reference' };
      } catch { throw error; }
    }
  },
  async relation(url) {
    const key = this.safeUrl(url);
    if (this.referenceMode) return this.referenceRelation(key);
    const memory = this.related.get(key);
    if (memory && Date.now() >= memory.savedAt && Date.now() - memory.savedAt < SW.cache.maxAge) return memory.name;
    if (this.pendingRelations.has(key)) return this.pendingRelations.get(key);
    // Cada relação tem seu próprio prazo: salvar outra não renova dados antigos.
    const cacheKey = 'relation:' + key;
    const cached = SW.cache.read(cacheKey);
    const match = cached?.data[0];
    if (cached?.fresh && match) {
      this.related.set(key, { name: match.name, savedAt: cached.savedAt });
      return match.name;
    }
    // Se a carga principal já falhou, evita esperar outro timeout em cada relação.
    if (this.networkUnavailable) {
      if (match) return match.name + ' (salvo)';
      try { return (await this.referenceRelation(key)) + ' (cópia local)'; }
      catch { /* Relações novas, ausentes na cópia, ainda podem ser consultadas. */ }
    }
    const request = (async () => {
      try {
        const item = await this.request(key);
        const name = item.name || item.title;
        if (typeof name !== 'string') throw new Error('Relação sem nome.');
        this.related.set(key, { name, savedAt: Date.now() });
        SW.cache.write(cacheKey, [{ name, url: key }]);
        return name;
      } catch (error) {
        if (match) return match.name + ' (salvo)';
        try { return (await this.referenceRelation(key)) + ' (cópia local)'; }
        catch { throw error; }
      }
    })();
    this.pendingRelations.set(key, request);
    try { return await request; }
    finally { this.pendingRelations.delete(key); }
  }
};
