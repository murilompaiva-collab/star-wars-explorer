const { test, expect } = require('@playwright/test');
const { readFileSync } = require('node:fs');
const data = JSON.parse(readFileSync('assets/data/reference.json'));
const axe = readFileSync('node_modules/axe-core/axe.min.js', 'utf8');
// Asserções de UI controladas: a rede real da galeria é auditada separadamente.
test.beforeEach(async ({ page }) => {
  await page.route('https://starwarsgallery.netlify.app/**', route => route.abort());
});
const pages = { people: ['personagens', 82], planets: ['planetas', 60], starships: ['naves', 36], vehicles: ['veiculos', 39] };

for (const width of [360, 768, 1440]) {
  for (const [category, [path, count]] of Object.entries(pages)) {
    test(`${category} ${width}px: cópia local, busca, modal, teclado e acessibilidade`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.route('https://swapi.dev/**', route => route.abort());
      await page.goto(`/${path}.html`);
      const input = page.getByRole('searchbox');
      await expect(input).toBeEnabled();
      await expect(page.locator('.character-card')).toHaveCount(count);
      await expect(page.locator('#notice')).toContainText('cópia local');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
      const name = data.categories[category][0].name;
      await input.fill(name.toUpperCase());
      await expect(page.locator('.character-card')).toHaveCount(1);
      await input.fill('nenhum resultado 999');
      await expect(page.locator('#emptyState')).toBeVisible();
      await page.getByRole('button', { name: 'Limpar pesquisa', exact: true }).click();
      await expect(page.locator('.character-card')).toHaveCount(count);
      await expect(input).toBeFocused();
      const button = page.getByRole('button', { name: 'Ver detalhes de ' + name, exact: true });
      await button.click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await expect(page.locator('#modalTitle')).toHaveText(name);
      await expect(page.locator('#modalBody')).not.toContainText('Carregando…');
      await expect(page.locator('#modalBody')).not.toContainText('Relação indisponível');
      expect(await page.locator('.modal-content').evaluate(el => el.scrollWidth <= el.clientWidth)).toBeTruthy();
      // O Bootstrap recebe Escape depois de concluir a transição e focar o modal.
      await expect(page.getByRole('dialog')).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).not.toBeVisible();
      await expect(button).toBeFocused();
      await page.addScriptTag({ content: axe });
      const violations = await page.evaluate(async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21aa'] } })).violations.map(item => ({ id: item.id, nodes: item.nodes.map(node => node.target) })));
      expect(violations).toEqual([]);
      expect(errors).toEqual([]);
      if (category === 'people' && [360,1440].includes(width)) {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `work/personagens-${width}.png`, fullPage: false });
      }
    });
  }
}

test('consulta à API simulada paginada, localStorage evita requisições ao recarregar', async ({ page }) => {
  let requests = 0;
  await page.route('https://swapi.dev/**', route => {
    requests++;
    const url = new URL(route.request().url());
    const n = Number(url.searchParams.get('page') || 1);
    const results = data.categories.people.slice((n - 1) * 10, n * 10);
    return route.fulfill({ json: { count: 82, next: n < 9 ? `https://swapi.dev/api/people/?page=${n + 1}` : null, results } });
  });
  await page.goto('/personagens.html');
  await expect(page.locator('.character-card')).toHaveCount(82);
  expect(requests).toBe(9);
  await expect(page.locator('#notice')).not.toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('swexplorer:v1:people')).data.length)).toBe(82);
  await page.reload();
  await expect(page.locator('.character-card')).toHaveCount(82);
  expect(requests).toBe(9);
  await page.getByRole('button', { name: 'Atualizar dados', exact: true }).click();
  await expect(page.getByRole('searchbox')).toBeEnabled();
  await expect(page.locator('.character-card')).toHaveCount(82);
  expect(requests).toBe(18);
  await page.getByLabel('Ordenar', { exact: true }).selectOption('asc');
  await expect(page.locator('.character-card h2').first()).toHaveText('Ackbar');
  await page.getByLabel('Ordenar', { exact: true }).selectOption('desc');
  await expect(page.locator('.character-card h2').first()).toHaveText('Zam Wesell');
  await page.getByRole('searchbox').fill('LUKE');
  await expect(page.locator('.character-card')).toHaveCount(1);
  await expect(page.locator('.character-card h2')).toHaveText('Luke Skywalker');
});

test('menu móvel, página inicial e créditos', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.route('https://swapi.dev/**', route => route.abort());
  await page.goto('/index.html');
  await page.screenshot({ path: 'work/inicio-320.png', fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  await page.getByRole('button', { name: 'Abrir menu' }).click();
  await page.getByRole('navigation').getByRole('link', { name: 'Veículos', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Veículos');
  await page.getByRole('link', { name: 'Sobre e créditos' }).click();
  await expect(page.getByRole('heading', { name: 'Dados e fontes' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  await page.screenshot({ path: 'work/creditos-320.png', fullPage: true });
});

test('fotos são solicitadas no card e modal; falha individual usa fallback', async ({ page }) => {
  const fixture = readFileSync('assets/images/fallback.svg');
  await page.route('https://swapi.dev/**', route => route.abort());
  // Bytes ilustrativos só para testar load/error; não representam fotografia auditada.
  await page.route('https://starwarsgallery.netlify.app/**', route => {
    if (route.request().url().endsWith('/2.jpg')) return route.abort();
    return route.fulfill({ contentType: 'image/svg+xml', body: fixture });
  });
  await page.goto('/personagens.html');
  const luke = page.locator('.character-card').filter({ has: page.getByRole('heading', { name: 'Luke Skywalker', exact: true }) });
  const image = luke.locator('img');
  await expect(image).toHaveAttribute('src', 'https://starwarsgallery.netlify.app/assets/people/1.jpg');
  await expect(image).toHaveAttribute('alt', 'Luke Skywalker');
  await expect.poll(() => image.evaluate(img => img.complete && img.naturalWidth > 0)).toBeTruthy();
  await expect(luke).not.toHaveClass(/image-unavailable/);
  const c3po = page.locator('.character-card').filter({ has: page.getByRole('heading', { name: 'C-3PO', exact: true }) });
  await expect(c3po.locator('img')).toHaveAttribute('src', 'assets/images/fallback.svg');
  await expect(c3po.locator('.record-tag')).toHaveText('FOTO INDISPONÍVEL');
  await luke.getByRole('button').click();
  await expect(page.locator('.detail-photo')).toHaveAttribute('src', 'https://starwarsgallery.netlify.app/assets/people/1.jpg');
  await expect(page.locator('.detail-photo')).toHaveAttribute('alt', 'Luke Skywalker');
});
