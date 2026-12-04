# Star Wars Explorer — briefing inicial e conferência de entrega

Este resumo reconstrói o **pedido inicial informado pelo estudante nesta conversa**. Não é uma cópia de um documento oficial do professor, que não foi fornecido.

## O que foi solicitado

Projeto acadêmico de Programação Web do IFSP: site multipágina moderno e responsivo que consome https://swapi.dev/.

Tecnologias: **HTML5, CSS3, JavaScript puro, Bootstrap 5, Fetch API com async/await e cache JSON no localStorage**. Não usar React, Vue, Angular, banco de dados ou backend. O código precisa ser simples o suficiente para **dois estudantes explicarem**.

Identidade: preto e tons escuros, dourado, elementos espaciais discretos e aparência cinematográfica, organizada e sem exagero.

Imagens: associação por IDs, arquivos locais ou fontes permitidas, fallback se faltar imagem. Não usar serviços instáveis ou proxies públicos. Os pedidos posteriores também excluíram imagens geradas artificialmente e fotos aleatórias, e exigiram registrar direitos e limitações.

## Conferência dos dez requisitos funcionais originais

| Pedido original | Onde está e como foi conferido |
|---|---|
| 1. Páginas separadas de personagens, planetas, naves e veículos | Quatro HTMLs com configurações próprias. Navegação coberta em Node/Chromium. |
| 2. Cabeçalho, menu e rodapé em todas as páginas | Presentes nas seis páginas, incluindo início e créditos; links locais conferidos. |
| 3. Carregamento automático da SWAPI | `SW.api.load` ao abrir uma categoria. Serviço externo sujeito à disponibilidade; contingência explícita se falhar. |
| 4. Paginação para obter todos os registros | `SW.api.all` segue `next`, rejeita ciclos, repetição, categoria incorreta e contagem incompleta. Teste de 82 pessoas em nove páginas. |
| 5. Cards resumidos | Nome, imagem e dois campos apropriados à categoria. Botão “Ver dossiê” acessível. |
| 6. Pesquisa por nome em cada categoria | Pesquisa local, sem novas requisições, ignorando caixa/acentos. Quatro categorias testadas. |
| 7. Modal Bootstrap com detalhes completos | Campos configurados, unidades, fotografia, relacionamentos por nome, datas e link de origem. Testes das quatro categorias, fechamento e retorno de foco. |
| 8. Mensagem sem resultados | Estado específico, com botão para limpar e retomar o catálogo. |
| 9. Cache JSON no localStorage | `savedAt`/`data`, validade de 24 horas e cache de relações por URL. Cache inválido ou bloqueado não interrompe o site. |
| 10. Layout responsivo | Grade, menu móvel, textos longos, modais e alvos de toque. Chromium a 320, 360, 768 e 1440 px; testes de overflow e axe-core com contraste. |

## Melhorias adicionais desta revisão

- Ordenar por nome A–Z/Z–A ou manter a ordem original. A lista original não é modificada; pesquisa e ordenação funcionam juntas.
- Botão **Atualizar dados**: ignora cache fresco para uma nova tentativa, mas preserva os dados anteriores se a API falhar.
- Indicação clara da origem: API, cache, cache anterior ou cópia local; sem apresentar dados históricos como consulta atual.
- Relações evitam repetir o timeout quando a consulta principal já identificou indisponibilidade e existe referência local.
- Início com explicação curta de como explorar; cards alinhados e melhor hierarquia de controles, preservando as fotos e as cores.
- CI de navegador corrigido: o job anterior falhava ao instalar Chromium em Ubuntu 26.04. Runner fixado em Ubuntu 24.04, compatível com a versão instalada de Playwright.

A cópia local foi acrescentada para a apresentação não depender exclusivamente da API: 82 personagens, 60 planetas, 36 naves, 39 veículos, com filmes/espécies para os relacionamentos. Sua origem, commit fixado e licença BSD estão registrados. Isso é contingência estática, não um backend ou um substituto silencioso da API.

## Verificações desta revisão

- `npm test`: teste de lógica original e **48 testes Node aprovados**.
- `npm run test:browser`: **15 cenários Chromium**, incluindo os quatro catálogos nas larguras de celular/tablet/desktop, pesquisa, modais, foco, contraste, atualização forçada e persistência do cache.
- `python tests/contact_sheets_test.py`: teste do gerador de auditoria aprovado.
- Sintaxe JavaScript/Python, SVGs, links e diff conferidos.

A auditoria automática mais recente consultada no GitHub (run `46991354272`, job `143858887487`, de 02/12/2026) baixou os **82 retratos sem falhas**, sem alertas de duplicatas exatas ou baixa resolução. Isso confirma disponibilidade/decodificação nessa execução, **não identidade visual ou licença de cada fotografia**. A inspeção manual das 82 fotos não é apresentada como concluída. O teste de navegador usa respostas controladas para imagens, sem fotos aleatórias no produto.

## Para entregar e apresentar

1. Abrir a versão publicada indicada na conversa ou servir a pasta por Live Server (`index.html`).
2. Demonstrar as quatro categorias, uma busca, um caso sem resultados e um modal com relacionamentos.
3. Mostrar ordenação e explicar a diferença entre cache, consulta à API e contingência local.
4. Usar `APRESENTACAO.md` para dividir a fala entre os dois estudantes.
5. Consultar `sobre.html` para créditos e direitos; não apresentar a oferta gratuita da galeria como licença livre de cada foto.

O projeto permanece HTML/CSS/JS puro, sem frameworks de aplicação, sem banco e sem backend. Node/Playwright/axe/jsdom/Pillow são ferramentas de teste/auditoria, não requisitos do servidor de produção.
