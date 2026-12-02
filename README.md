# Star Wars Explorer

Projeto acadêmico de Programação Web do IFSP. Site multipágina, responsivo e sem backend: HTML5, CSS3, JavaScript puro, Bootstrap 5.3.3 local, Fetch API com async/await e cache JSON no localStorage.

## Executar e apresentar

1. Baixe a branch `work` e abra a pasta do projeto no VS Code.
2. Inicie o **Live Server** e abra `index.html`. Alternativa: `python -m http.server 5500` na pasta e acesse `http://localhost:5500` (em alguns sistemas, use `python3`).
3. Escolha uma categoria, pesquise pelo nome e clique em **Ver dossiê**.

Não é necessário instalar Node, Python ou dependências no servidor de hospedagem: todos os arquivos do site são estáticos. Live Server/Python são apenas opções para servir esses arquivos durante a apresentação; abrir pelo protocolo `file://` não é suportado pelo Fetch.

## O que está entregue

- Início e páginas separadas de personagens, planetas, naves e veículos.
- Cabeçalho, menu responsivo e rodapé em todas as páginas.
- Carregamento automático e paginação completa da SWAPI seguindo `next`.
- Cards, pesquisa por nome sem diferenciar caixa/acentos, mensagem sem resultados e botão de limpar.
- Modal Bootstrap com todos os campos definidos da categoria e nomes dos relacionamentos (planeta natal, moradores, pilotos, filmes, espécies, naves e veículos, conforme o registro).
- Cache de 24 horas, recuperação com cache antigo e tratamento de erro de rede/armazenamento.
- Cópia local de consulta dos fixtures originais da SWAPI: **82 personagens, 60 planetas, 36 naves e 39 veículos**. Se API e cache não estiverem disponíveis, o site carrega essa cópia com aviso; os relacionamentos também funcionam. Não é uma consulta ao vivo nem um novo backend.
- Fotos e imagens da fonte documentada StarWarsGallery, por categoria/ID real, nos cards e modais. Uma falha individual usa o fallback local; substituições locais por ID têm prioridade. Não há fotos aleatórias ou geradas. Créditos e limitações de direitos em `sobre.html` e `docs/IMAGENS.md`.
- Página **Sobre e créditos**, com fonte, licença e limitações de dados/imagens.

## Como o código está organizado

| Arquivo | Responsabilidade |
|---|---|
| `index.html`, `personagens.html`, `planetas.html`, `naves.html`, `veiculos.html` | Estrutura e navegação das páginas |
| `sobre.html` | Explicação do projeto, fontes e licenças |
| `assets/css/styles.css` | Identidade escura/dourada e responsividade |
| `assets/js/categories.js` | Campos, relacionamentos, rótulos e unidades |
| `assets/js/api.js` | Fetch, paginação, consultas relacionadas e contingência local |
| `assets/js/cache.js` | Leitura, validade e escrita JSON no localStorage |
| `assets/js/images.js` | ID real da SWAPI, mapeamento local e fallback |
| `assets/js/app.js` | Cards, pesquisa, estados da interface e modal |
| `assets/data/reference.json` | Dados originais convertidos para contingência |
| `assets/vendor/bootstrap/` | Bootstrap 5.3.3 e licença MIT |
| `docs/APRESENTACAO.md` | Roteiro para dois estudantes e checklist de entrega |

Os scripts usam `defer` e compartilham o objeto `SW`. Dados são inseridos com `textContent`, sem concatenar conteúdo da API em HTML. Não há React, banco, autenticação, chaves de API, compilação ou servidor de aplicação.

## Fluxo de dados

`cache válido → usar JSON salvo`; sem cache válido, `API → seguir next → validar categoria/IDs/contagem → gravar cache completo`. Em caso de falha, `cache antigo → cópia original local → mensagem de erro`, nessa ordem. A cópia local não é gravada como se fosse resposta nova da API. Relações têm cache individual e consultas concorrentes são compartilhadas.

A API tem timeout de 8 segundos por requisição. Sua disponibilidade e CORS dependem do serviço público. O modo local usa uma cópia histórica, preparada em 02/12/2026 a partir do commit `db826e26650c7a050b4074ba651242ed2a0b2f1b` de [phalt/swapi](https://github.com/phalt/swapi). A licença BSD e os créditos estão em `assets/data/SWAPI-LICENCE.txt`; textos de abertura dos filmes não foram incluídos.

Para reconstruir a cópia a partir da fonte fixada: `python scripts/build-reference-data.py` (requer acesso a raw.githubusercontent.com). O conversor une os campos de transporte e deriva relações inversas a partir dos registros originais; não inventa nomes, alturas ou datas.

## Verificação

Node.js 20+ é usado somente para testar:

```sh
npm ci
npm test
npm run test:browser
```

O teste de navegador usa o Chromium do sistema quando presente. Em outro computador, instale o navegador de teste com `npx playwright install chromium`, ou indique seu executável em `CHROMIUM_PATH`. O Playwright inicia e encerra um servidor estático temporário na porta 4175; não há backend de produção.

A suíte cobre quatro categorias, paginação de 82 pessoas em nove páginas, cache, busca, casos sem resultado, modais, relações, foco e rejeição de dados inválidos. Os testes Chromium usam larguras de 320, 360, 768 e 1440 px, conferem ausência de overflow e aplicam axe-core incluindo contraste. Testes de API usam respostas controladas; não comprovam disponibilidade atual de swapi.dev.

Auditoria de imagens (opcional, fora do site): `python -m pip install -r scripts/requirements-audit.txt` e `python tests/contact_sheets_test.py`. Mais detalhes históricos em `docs/AUDITORIA.md`; esses documentos distinguem verificação visual real de disponibilidade HTTP.

## Direitos e limitações

Bootstrap: MIT. Fixtures originais SWAPI: BSD, Paul Hallett e colaboradores. Star Wars, seus nomes e personagens pertencem aos respectivos titulares. Projeto educacional independente, sem afiliação com Lucasfilm/Disney. As imagens externas são incorporadas da galeria oferecida pelo autor para aprendizagem, sem cópia dos arquivos para o repositório. Isso não comprova licença livre de cada fotografia ou autorização para exploração comercial. A verificação visual individual das 82 fotos não foi certificada nesta sessão; uma falha individual exibe o fallback. Consulte `docs/IMAGENS.md` e `sobre.html`.

## Conferência final do briefing

O primeiro pedido informado na conversa e a matriz dos dez requisitos estão em `docs/BRIEFING-E-ENTREGA.md`. Esta revisão também adiciona ordenação por nome, indicação da origem dos dados e atualização manual sem perda do cache em caso de falha. O roteiro para dois estudantes continua em `docs/APRESENTACAO.md`.
