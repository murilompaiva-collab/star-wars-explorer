# Roteiro de apresentação — Star Wars Explorer

## Antes de começar

- Abrir `index.html` pelo Live Server ou outro servidor estático.
- Abrir as quatro categorias e esperar os cards aparecerem.
- Se a SWAPI falhar, o aviso de cópia local é esperado: não representa erro do projeto nem uma consulta ao vivo.
- A entrega incorpora imagens da StarWarsGallery por ID. Se uma imagem falhar, somente aquele registro usa o símbolo local. Não apresentar símbolos como fotos nem o serviço gratuito como licença livre de todos os retratos.

## Estudante 1 — estrutura e interface (2–3 minutos)

1. Mostrar o início e explicar o objetivo: explorar informações de Star Wars por categoria.
2. Navegar entre personagens, planetas, naves e veículos; destacar cabeçalho, menu e rodapé compartilhados visualmente.
3. Demonstrar pesquisa por “Luke”, pesquisa sem resultado, limpar e ordenar por nome.
4. Abrir um dossiê, mostrar campos, unidades e relacionamentos. Fechar com Escape e explicar o retorno de foco.
5. Reduzir a janela para mostrar o menu móvel e os cards reorganizados.

Arquivos a explicar: HTML das páginas, `styles.css`, configuração `categories.js` e renderização em `app.js`. O Bootstrap fornece grade/menu/modal; o CSS próprio define a identidade.

## Estudante 2 — dados, cache e tratamento de erros (2–3 minutos)

1. Mostrar `api.js`: a função `all` segue `next` até não haver outra página e acumula `results`.
2. Explicar `async/await`, `response.ok`, timeout e `try/catch`.
3. Mostrar a indicação de origem, o botão Atualizar dados e o localStorage: `swexplorer:v1:people` e chaves equivalentes. O JSON inclui `savedAt` e `data`, com validade de 24 horas.
4. Explicar que a pesquisa é local e não dispara novas requisições. Relações são resolvidas sob demanda e têm cache individual.
5. Explicar a ordem de contingência: cache válido, API, cache antigo, cópia original local. Não chamar a cópia de API ao vivo.
6. Mostrar `sobre.html`: fontes, licença BSD dos dados, MIT do Bootstrap e estratégia de imagens por ID real.

## Perguntas comuns

**Por que 82 personagens e ID 83?** Os IDs não são contínuos; o registro 17 não está no conjunto. O código usa a URL do registro, não a posição do card.

**Há backend ou banco?** Não. O servidor estático só entrega arquivos; Fetch e localStorage funcionam no navegador.

**Por que não usar qualquer imagem da internet?** HTTP 200 não prova identidade nem autorização. Usamos a galeria cujo autor documenta o uso para aprendizagem, com créditos e limitações registradas. Substituições locais devem ter fonte e direitos conferidos.

**Como funciona sem a API?** A cópia local vem dos fixtures originais identificados por commit, com relações preservadas e aviso na interface. Ela não é gravada no cache como resposta nova da API.

**O que os testes garantem?** Verificam dados, navegação e interações em ambiente controlado. Os testes de navegador verificam Chromium em tamanhos de celular/tablet/computador; não garantem disponibilidade permanente de um serviço externo.

## Checklist dos requisitos

- [x] HTML5, CSS3, JavaScript puro e Bootstrap 5 local.
- [x] Quatro páginas de categorias com navegação e rodapé.
- [x] Fetch com async/await, carga automática e todas as páginas da API.
- [x] Cards, pesquisa e estado sem resultados.
- [x] Modais com campos e relacionamentos.
- [x] Cache JSON no localStorage e tratamento de falhas.
- [x] Responsividade, teclado, rótulos e verificações automatizadas de contraste.
- [x] Estratégia de imagens por ID e fallback sem fontes aleatórias.
- [x] Créditos, instruções de execução e cópia de consulta para apresentação.

A revisão fotográfica individual da issue #2 não é apresentada como concluída: as imagens são incorporadas da fonte documentada sem declarar todas as identidades/licenças como verificadas. O fallback é acionado somente em falhas individuais.
