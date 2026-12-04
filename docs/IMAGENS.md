# Fotografias e créditos

## Fonte usada no site

As imagens das quatro categorias são solicitadas diretamente à **StarWarsGallery**, serviço estático de Sergio Coitiño. O próprio autor documenta o uso em projetos de aprendizagem e o contrato por categoria/ID:

- Documentação: https://dev.to/sergiocoitino/free-images-for-swapi-the-star-wars-api-no-api-key-cors-enabled-3873
- Serviço: https://starwarsgallery.netlify.app/
- Endereço: `https://starwarsgallery.netlify.app/assets/{category}/{id}.jpg`
- Consultado em: 02/12/2026.

Não há proxy público de imagens nem geração artificial. Os arquivos da galeria não são copiados para este repositório; o navegador os carrega da fonte. `SW.images.galleryIds` contém os IDs reais do conjunto local, inclusive 82 pessoas de 1 a 83 sem o 17. URLs de outro host ou categoria não podem selecionar o mesmo ID por acidente.

As imagens aparecem nos cards e no modal. Uma substituição explícita em `SW.images.records[category][id]` tem prioridade; assim, um retrato incorreto pode ser corrigido individualmente sem desligar todas as outras fotos. O fallback local é usado somente para ID desconhecido ou falha individual de carregamento. Não há foto aleatória de substituição.

## Direitos e limites

A documentação do fornecedor anuncia um serviço gratuito para aprendizagem e mostra explicitamente a incorporação dessas URLs. Isso é a fonte da integração, **não** comprovação de que todas as fotografias tenham licença livre ou autorização dos titulares de Star Wars. Não foi encontrada nessa documentação uma licença individual CC/BSD/MIT para os retratos. Direitos dos personagens, filmes e fotografias permanecem com seus titulares. O uso acadêmico não concede automaticamente autorização comercial ou de redistribuição dos arquivos.

Esta revisão registra essa limitação e dá crédito ao fornecedor, sem afirmar licença de terceiros que não foi verificada. Antes de reutilização comercial ou cópia local das fotografias, conferir autorização e atribuição individualmente.

## Verificação realizada

- O autor afirma correspondência por ID na documentação citada.
- Os logs históricos da execução Actions `43235149749`, job `131240418755`, registram HTTP 200 para os 82 retratos e nenhum alerta de arquivo exatamente duplicado/baixa resolução. Esses resultados são históricos, não inspeção visual individual.
- A rede desta sessão bloqueia a galeria; a solicitação de acesso foi recusada pela configuração publicada do ambiente. Portanto, não se afirma que as 82 identidades visuais foram conferidas nesta revisão.
- Testes verificam IDs, categoria, prioridade de substituição local, requisição de imagem no card/modal, texto alternativo e fallback individual quando a imagem falha. O teste de load/error usa bytes ilustrativos controlados e não é apresentado como auditoria de fotografia real.
- `people-image-review.csv` continua registrando as pendências visuais. A galeria foi reativada como fonte documentada; linhas não inspecionadas não foram marcadas como corretas.

A suspensão global de fotografias da revisão anterior foi revertida: ela não atendia à apresentação solicitada. Fotos não foram substituídas silenciosamente por ícones como solução definitiva.
