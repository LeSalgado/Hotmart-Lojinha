# Prompt — Protótipo navegável da visão futura da Hotmart Lojinha

## Papel

Atue como um Product Designer sênior de uma big tech, com experiência em Canva, Shopify, Nuvemshop e ferramentas B2B de commerce enablement. Crie um protótipo navegável em HTML/CSS/JavaScript que comunique a visão futura da **Hotmart Lojinha** para uma discussão estratégica com produto, design, engenharia e negócio.

Use a Supliful apenas como benchmark de estrutura, clareza operacional e progressão de onboarding. Não copie marca, textos, identidade visual ou composição pixel a pixel. A solução deve parecer nativa do ecossistema Hotmart e resolver o caso específico de creators, editoras e parceiros que desejam transformar catálogos físicos em lojas prontas para vender.

## Objetivo do protótipo

Demonstrar, sem login e sem integrações reais, como um creator ou editora poderia:

1. conectar sua conta Hotmart;
2. importar produtos via site, planilha ou API;
3. revisar e enriquecer o catálogo;
4. criar produtos na Hotmart e gerar checkouts;
5. montar e personalizar uma loja;
6. publicar a loja e páginas individuais de produto;
7. acompanhar pedidos e desempenho;
8. repetir o fluxo para múltiplas lojas e catálogos.

O protótipo deve ser convincente o suficiente para que o time consiga discutir a visão de produto, a arquitetura de informação, o modelo operacional e as prioridades do MVP.

## Restrições do protótipo

- Não implementar login.
- Não chamar APIs reais da Hotmart, Record, Shopify ou qualquer terceiro.
- Não usar credenciais ou secrets.
- Não executar scraping.
- Usar apenas dados mockados locais.
- Todas as ações devem parecer funcionais por meio de estados simulados, loaders curtos, progressos, toasts, drawers e modais.
- Criar uma rota inicial `/prototype` ou um arquivo HTML autocontido equivalente.
- Manter o protótipo isolado da aplicação atual.
- Ser totalmente responsivo, mas priorizar desktop para apresentação ao time.
- Usar HTML semântico, navegação por teclado, contraste AA e estados de foco visíveis.

## Contexto do produto

A Hotmart Lojinha transforma catálogos físicos em lojas prontas para vender. O caso demonstrativo é a **Editora Record**:

- 750+ livros disponíveis para importação;
- capas, títulos, descrições, ISBN/SKU e preços;
- criação de produtos físicos na Hotmart;
- geração de checkout por produto;
- publicação de uma loja completa;
- páginas individuais de produto que podem ser divulgadas diretamente pela editora.

## Princípio de experiência

Organize a experiência em cinco etapas fáceis de entender:

1. **Conectar** — conectar Hotmart e validar permissões.
2. **Importar** — escolher a origem do catálogo.
3. **Preparar** — revisar dados, corrigir pendências e definir regras em massa.
4. **Publicar** — gerar produtos, checkouts e a loja.
5. **Vender** — acompanhar pedidos, conversão e saúde do catálogo.

O usuário deve sempre saber:

- onde está;
- o que já concluiu;
- o próximo passo recomendado;
- o impacto da ação;
- quais itens precisam de atenção.

## Arquitetura de informação

Criar um app shell consistente com:

- barra lateral fixa;
- logo provisório “Lojinha by Hotmart”;
- seletor da loja ativa no topo da sidebar;
- navegação agrupada;
- área principal clara e espaçosa;
- barra superior contextual com busca, ajuda e botão primário;
- perfil mockado no rodapé da sidebar.

### Navegação lateral

**Visão geral**

- Início
- Checklist de lançamento

**Catálogo**

- Descobrir produtos
- Meus produtos
- Importações

**Loja**

- Minha loja
- Aparência
- Páginas de produto

**Operação**

- Pedidos
- Checkouts
- Integrações

**Crescimento**

- Desempenho
- Serviços

## Direção visual

Criar uma interface premium, editorial e operacional:

- fundo geral `#F6F6F4`;
- superfícies brancas;
- texto principal quase preto `#1D1D1B`;
- verde Hotmart/Lojinha como ação positiva, aproximadamente `#12A66A`;
- laranja Hotmart reservado para CTAs de publicação e momentos de marca;
- bordas sutis `#E7E7E2`;
- cantos de 14–18px;
- sombras leves, usadas apenas para hierarquia;
- tipografia sans moderna e legível;
- ícones lineares consistentes;
- bastante respiro e densidade de informação controlada;
- tabelas e cards devem parecer ferramentas de trabalho, não landing pages genéricas.

Evitar:

- excesso de gradientes;
- excesso de cards dentro de cards;
- emojis como ícones principais;
- interfaces infantis;
- textos genéricos como “Lorem ipsum”;
- cores decorativas sem significado;
- copiar o verde, logotipo ou componentes da Supliful.

## Telas e estados navegáveis

### 1. Início / Command Center

Inspirar-se na clareza do checklist da Supliful, mas adaptar para o fluxo da Lojinha.

Conteúdo:

- saudação: “Boa noite, Leandro”; 
- loja ativa: “Editora Record”; 
- status geral: “Loja em preparação”; 
- progresso: `5 de 8 etapas concluídas — 63%`;
- CTA principal: “Continuar configuração”;
- CTA secundário: “Ver loja”.

Checklist com 8 etapas:

1. Definir perfil da marca — concluído;
2. Conectar Hotmart — concluído;
3. Importar catálogo — concluído;
4. Revisar produtos — em andamento, 12 pendências;
5. Gerar produtos e checkouts — em andamento, 48 de 750;
6. Personalizar loja — concluído;
7. Revisar frete e políticas — pendente;
8. Publicar loja — bloqueado até concluir pendências.

Adicionar:

- métricas rápidas: produtos importados, produtos publicados, pedidos, receita mockada;
- card “O que precisa da sua atenção”;
- atividade recente;
- miniatura da loja com botão de preview.

### 2. Descobrir produtos

Um catálogo visual semelhante ao padrão de marketplaces B2B, adaptado para editoras e creators.

Conteúdo:

- busca ampla;
- filtros por origem, categoria, disponibilidade, faixa de preço e status;
- ordenação;
- cards grandes com capa, título, autor, ISBN, preço de origem e preço sugerido;
- seleção múltipla;
- ação “Adicionar ao meu catálogo”.

Mockar cards de livros da Record, como:

- É isso!;
- Ala D;
- Lugar de fala;
- O trem da meia-noite;
- Como laranja amarga;
- Torto Arado.

### 3. Importações

Tela que materializa o diferencial do produto.

Mostrar três métodos:

- **Importar de um site** — URL do catálogo, com exemplo `record.com.br`;
- **Enviar planilha** — drag and drop de XLSX/CSV;
- **Conectar uma API** — fluxo técnico orientado.

Ao clicar em “Importar de um site”, abrir um wizard em modal/drawer:

1. inserir URL;
2. detectar plataforma e quantidade aproximada de produtos;
3. mostrar quais campos foram encontrados;
4. escolher regras padrão;
5. simular importação com barra de progresso;
6. mostrar resumo: `750 encontrados`, `738 prontos`, `12 precisam de revisão`.

### 4. Meus produtos

Tabela operacional com:

- imagem;
- produto;
- ISBN/SKU;
- preço;
- status de conteúdo;
- status Hotmart;
- checkout;
- loja;
- última atualização;
- menu de ações.

Controles:

- busca;
- filtros por status;
- seleção em massa;
- ação “Gerar na Hotmart”; 
- ação “Editar em massa”; 
- action bar fixa ao selecionar itens.

Estados de produto:

- pronto para publicar;
- precisa de revisão;
- gerando produto;
- publicado;
- erro de integração.

Ao clicar em um produto, abrir uma tela ou drawer detalhado com:

- prévia da capa;
- conteúdo importado;
- preço e margem;
- peso e dimensões;
- frete;
- descrição;
- status de validação;
- preview da página pública;
- botão “Salvar e gerar checkout”.

### 5. Integrações

Cards de integrações, inspirados na legibilidade da Supliful, mas contextualizados:

- Hotmart — conectada;
- Shopify — disponível;
- Nuvemshop — em breve;
- Planilhas — ativa;
- Webhooks — 2 configurados.

Para Hotmart, mostrar:

- ambiente Sandbox/Produção;
- Client ID mascarado;
- status do token;
- última validação;
- escopos/permissões;
- botão “Revalidar conexão”;
- link “Ver instruções de configuração”.

Nunca exibir Client Secret completo.

### 6. Minha loja

Gerenciador de lojas com:

- card da “Editora Record”; 
- status publicada/rascunho;
- URL pública;
- quantidade de produtos;
- pedidos e conversão mockados;
- miniatura visual;
- ações “Abrir loja”, “Personalizar” e “Configurações”.

Incluir CTA “Criar nova loja” para comunicar a visão multi-store.

### 7. Editor de aparência

Editor visual no padrão 80/20:

- painel de controles à esquerda;
- preview ao vivo à direita;
- alternância desktop/mobile;
- presets de tema;
- identidade: logo, cores e fontes;
- header e barra de anúncio;
- banners;
- ordem e visibilidade das seções;
- estilo dos cards;
- rodapé;
- botão “Publicar alterações”.

Não tentar ser um page builder completo. Priorizar presets e escolhas guiadas com flexibilidade suficiente para gerar variedade de marca.

### 8. Páginas de produto

Listar as páginas públicas individuais e comunicar que são ativos de marketing compartilháveis.

Cada linha deve mostrar:

- produto;
- URL pública;
- status;
- visualizações;
- cliques em comprar;
- conversão;
- ações “Copiar link”, “Ver página” e “Personalizar”.

Ao clicar em “Ver página”, abrir uma página pública premium com:

- capa grande;
- título, autor, preço e CTA;
- selo da editora;
- benefícios de compra segura;
- descrição editorial;
- detalhes do livro;
- recomendações;
- CTA sticky no mobile;
- botão de compartilhar/copiar link.

### 9. Pedidos

Tela operacional inspirada no benchmark:

- busca por pedido, produto ou comprador;
- tabs: Todos, Novos, Pagos, Em processamento, Enviados, Concluídos, Cancelados;
- filtros por loja e período;
- tabela com pedido, comprador, itens, valor, status, pagamento e data;
- empty states úteis;
- drawer de detalhes ao clicar.

### 10. Checkouts

Tabela com:

- produto;
- ucode mascarado;
- ambiente;
- URL de checkout;
- status;
- última validação;
- cliques e conversão mockados;
- ações “Copiar”, “Testar” e “Regenerar”.

Adicionar aviso claro: Sandbox não gera links vendáveis; Produção gera checkouts reais.

### 11. Desempenho

Dashboard leve com:

- receita;
- pedidos;
- conversão;
- ticket médio;
- visitantes;
- funil loja → página de produto → checkout → compra;
- produtos mais vendidos;
- páginas com melhor conversão;
- filtro de período e loja.

Usar gráficos simples e legíveis; dados mockados da Record.

### 12. Serviços

Inspirar-se no modelo de add-ons da Supliful para comunicar possíveis fontes futuras de receita:

- configuração assistida da loja;
- design de banners;
- revisão de catálogo;
- migração de produtos;
- configuração de frete;
- campanha de lançamento.

Cada serviço deve ter descrição, escopo, prazo indicativo e CTA “Solicitar”. Não mostrar serviços indisponíveis como se fossem clicáveis.

## Fluxos obrigatoriamente navegáveis

### Fluxo A — Record do zero à publicação

Início → Importações → Importar de site → detectar 750 produtos → concluir importação → Meus produtos → filtrar pendências → corrigir um item → selecionar 10 produtos → Gerar na Hotmart → acompanhar progresso → abrir checkout → Minha loja → Publicar.

### Fluxo B — Personalização da loja

Minha loja → Personalizar → escolher preset → editar banner → alternar mobile/desktop → publicar → abrir preview público.

### Fluxo C — Uso de link direto

Páginas de produto → selecionar “Ala D” → copiar link → abrir página pública → clicar em “Comprar agora” → modal simulando redirecionamento seguro ao checkout.

### Fluxo D — Operação

Pedidos → filtrar “Novos” → abrir pedido → alterar status simulado → toast de confirmação.

## Componentes e padrões

- sidebar com estado ativo;
- topbar contextual;
- progress tracker;
- cards de KPI;
- data tables responsivas;
- filtros em chips;
- action bar de seleção em massa;
- wizard em etapas;
- drawer lateral;
- modal de confirmação;
- toasts;
- skeleton/loading;
- empty states com próxima ação;
- badges de status sem depender apenas de cor;
- tooltips para termos técnicos;
- command palette opcional com `⌘K`.

## Microcopy

Usar português do Brasil, tom direto, tranquilizador e orientado a ação.

Preferir:

- “12 produtos precisam de revisão”;
- “Vamos corrigir isso antes de publicar”;
- “A conexão com a Hotmart está funcionando”;
- “Seus produtos continuam salvos como rascunho”;
- “Gerar 10 produtos na Hotmart”.

Evitar:

- jargão técnico sem explicação;
- mensagens genéricas como “Algo deu errado”;
- tom excessivamente informal;
- promessas não suportadas.

## Dados mockados

Usar Editora Record como organização e pelo menos 12 livros realistas. Os dados devem ficar em um único objeto JavaScript local, facilitando futuras trocas.

Criar estados mockados:

- 750 encontrados;
- 738 prontos;
- 12 com pendências;
- 48 publicados;
- 6 pedidos hoje;
- R$ 2.840 de receita no período;
- 3,8% de conversão.

Não inserir credenciais reais, tokens, emails reais ou dados pessoais.

## Critérios de aceite

- Todas as 12 telas são acessíveis pela navegação lateral.
- Os quatro fluxos principais podem ser demonstrados sem URLs quebradas.
- Pelo menos um wizard, um drawer, um modal, um toast e um loading state funcionam.
- A sidebar e a topbar permanecem consistentes entre telas.
- O progresso do checklist muda ao concluir ações simuladas.
- A importação simulada atualiza o catálogo.
- A geração simulada atualiza status e checkouts.
- O editor altera o preview público.
- Copiar link mostra feedback visual.
- A página pública de produto funciona isoladamente como landing page.
- O protótipo é responsivo e apresentável em 1440px e 390px.
- O código é organizado em componentes e dados mockados, sem integrações reais.

## Referências visuais fornecidas

Usar as capturas apenas como benchmark de padrões e hierarquia:

- `/Users/leandrosalgado/Desktop/Captura de Tela 2026-08-05 às 22.13.05.png` — dashboard e checklist;
- `/Users/leandrosalgado/Desktop/Captura de Tela 2026-08-05 às 22.13.08.png` — catálogo visual;
- `/Users/leandrosalgado/Desktop/Captura de Tela 2026-08-05 às 22.13.16.png` — tabela de produtos;
- `/Users/leandrosalgado/Desktop/Captura de Tela 2026-08-05 às 22.13.19.png` — integrações/lojas;
- `/Users/leandrosalgado/Desktop/Captura de Tela 2026-08-05 às 22.13.49.png` — pedidos e filtros;
- `/Users/leandrosalgado/Desktop/Captura de Tela 2026-08-05 às 22.14.02.png` — serviços adicionais.

## Entrega esperada

Entregar um protótipo HTML navegável, visualmente consistente e pronto para demonstração, acompanhado de:

1. URL/rota inicial;
2. mapa das telas;
3. roteiro de demonstração de 5 minutos;
4. lista do que é simulado;
5. lista das decisões de produto que o protótipo pretende destravar.

