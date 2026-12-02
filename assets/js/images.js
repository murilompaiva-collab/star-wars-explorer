window.SW = window.SW || {};
SW.images = {
  fallback: 'assets/images/fallback.svg',
  fallbacks: { people: 'assets/images/fallback.svg', planets: 'assets/images/planets.svg', starships: 'assets/images/starships.svg', vehicles: 'assets/images/vehicles.svg' },
  // Substituições locais individuais têm prioridade sobre a fonte externa.
  // Galeria documentada pelo fornecedor; ver créditos e limitações em docs/IMAGENS.md.
  records: { people: {}, planets: {}, starships: {}, vehicles: {} },
  galleryBase: 'https://starwarsgallery.netlify.app/assets/',
  galleryIds: {"people":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83],"planets":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60],"starships":[2,3,5,9,10,11,12,13,15,17,21,22,23,27,28,29,31,32,39,40,41,43,47,48,49,52,58,59,61,63,64,65,66,68,74,75],"vehicles":[4,6,7,8,14,16,18,19,20,24,25,26,30,33,34,35,36,37,38,42,44,45,46,50,51,53,54,55,56,57,60,62,67,69,70,71,72,73,76]},
  id(value, category) {
    try {
      const url = new URL(value);
      if (!['https:', 'http:'].includes(url.protocol) || url.hostname !== 'swapi.dev' || url.username || url.password || url.port) return '—';
      const match = url.pathname.match(/^\/api\/(people|planets|starships|vehicles)\/(\d+)\/?$/);
      return match && (!category || match[1] === category) ? match[2] : '—';
    } catch { return '—'; }
  },
  get(category, url) {
    const id = this.id(url, category);
    if (this.records[category]?.[id]) return this.records[category][id];
    // Usamos o ID real e a categoria, jamais a posição do card ou uma foto aleatória.
    if (this.galleryIds[category]?.includes(Number(id))) return `${this.galleryBase}${category}/${id}.jpg`;
    return this.fallbacks[category] || this.fallback;
  }
};
