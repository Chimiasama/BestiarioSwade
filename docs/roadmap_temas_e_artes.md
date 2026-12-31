# Roadmap Mestre de Temas, Tipografia, Artes & PDF — Bestiário de Lendas (SWADE)

> **Status:** **Onda 0 + Onda 1 + correções críticas concluídas** (motor de 20 temas × 2 modos independentes, `THEME_SKINS`/`ThemeBackdrop`, `ThemeModal`, `offlineAssets`, `pdfSafe()` + tema independente no PDF, fallback sem texto em inglês, escudos SWADE, moldura Carta Selvagem e Lightbox fullscreen de arte para jogadores). Próximos passos: fontes OFL extras (Onda 2), `cards-a4` + skins flagships em WebP/JPG (Onda 3) e demais temas + retratos *borderless* (Onda 4).
>
> **Objetivo:** Alinhar e elevar o **Bestiário de Lendas** (`BestiarioSwade`) ao mesmo padrão de suntuosidade visual, acabamento, tipografia, leitura relâmpago e exportação em PDF/cartões do **`Forja-2024`**, adaptado integralmente à identidade *pulp*/cinematográfica e aos múltiplos cenários de **Savage Worlds — Edição Aventura (SWADE)**.

---

## 1. Diagnóstico Comparativo (Inspeção Real do Código, Assets e Git)

### 1.1 Referência de excelência: `Forja-2024`

Inspeção feita sobre o commit mais recente (`67d7b95`):

| Pilar | Como o `Forja-2024` resolve | Arquivos-chave |
|---|---|---|
| **2 eixos independentes** | Separa **Claro/Escuro** (`html.dark`) de **Tema Visual** (`html[data-palette="<id>"]`). Qualquer tema funciona nos dois modos, com superfícies escuras matizadas na cor do tema (nunca cinza genérico). | `src/data/themes.ts`, `src/index.css` |
| **Catálogo agrupado (`ThemeGroup`)** | 14 temas em 5 grupos (`Padrão`, `Elementais`, `Natureza & Feérico`, `Classes & Poder`, `Sombrio & Cósmico`), com `swatch`, `swatchSecondary`, `pdfAccent`, `pdfAccentSoft` e 13 CSS vars por tema. | `src/data/themes.ts`, `src/data/themes.test.ts` |
| **`THEME_SKINS` (ilustração + fallback SVG)** | `page-bg.webp` (aquarela sutil) + 4 adesivos RGBA transparentes (`corner-tl/tr/bl/br.webp`) + `pdf-a4-bg.jpg` (A4 pintado sem texto). Se o tema ainda não tem skin, cai automaticamente em vetores SVG leves por tema. | `src/utils/themeSkins.ts`, `src/components/ThemeBackdrop.tsx` |
| **Posicionamento seguro (zero bloqueio)** | Todos os adesivos usam `pointer-events-none select-none no-print`. Na ficha (`planner`), `cornerTl/Tr` ficam ancorados em `SheetHeaderRibbon` e `cornerBl/Br` em `PlannerWorkspace` (com `pb-16 sm:pb-24` reservado). Nas demais telas, ficam no `ThemeBackdrop` (`showCorners={view !== 'planner'}`) para **nunca duplicar adesivos**. | `ThemeBackdrop.tsx`, `SheetHeaderRibbon.tsx`, `PlannerWorkspace.tsx` |
| **Opacidade e brilho separados por modo** | Fundo em aquarela usa `opacity-50 dark:opacity-15 dark:brightness-75 dark:contrast-125` + vinheta central para preservar leitura em ambos os modos. Adesivos usam `opacity-85 dark:opacity-50`. | `ThemeBackdrop.tsx` |
| **Tipografia empacotada** | `@fontsource/cormorant-garamond` (display), `@fontsource/plus-jakarta-sans` (corpo), `@fontsource/jetbrains-mono` (números/dados com `tabular-nums`), importadas localmente em `src/main.tsx` (100% offline). | `src/main.tsx`, `package.json`, `src/index.css` |
| **Artes de criaturas** | Pasta `src/assets/creatures/*.webp` (640×480) indexada por `creatureArt.ts` (2/50 prontas: `aranha.webp`, `escorpiao.webp`, qualidade pintada em cena atmosférica). | `src/utils/creatureArt.ts`, `src/assets/creatures/` |
| **PDF A4 pintado & Cartas** | `jsPDF` com `pdfSafe()` (sanitiza símbolos fora de WinAnsi preservando acentos PT-BR), cache em memória do fundo A4 embutido **uma única vez** por alias (`'forja-theme-bg'`), `MARGIN = 10 mm`, `SAFE_BOTTOM = PAGE_H - 13 mm`, faixa opaca atrás do rodapé, tema do PDF **independente** do tema do app e cartas recortáveis em grade A4 (`mtg` / `tarot`). | `src/utils/pdfSheetGenerator.ts`, `src/utils/pdf/palette.ts`, `src/utils/pdf/grimoirePages.ts` |
| **Verificação** | `npm run lint && npm test && npm run build && npm run test:e2e` (inclui `src/data/themes.test.ts` validando todos os temas e skins). | `doc/13_guia_artes_temas_e_pdf.md` |

### 1.2 Estado real atual: `BestiarioSwade` (Bestiário de Lendas)

Inspeção feita sobre o commit mais recente (`4fa9644`):

| Aspecto | Estado real encontrado |
|---|---|
| **Stack** | **React 19 + Vite 6 + TypeScript 5.8 + Tailwind CSS v4 + Capacitor 8 Android** (`com.bestiariodelendas.app`), com `d3` (estatísticas), `lucide-react`, `jspdf` 4.2.1 e Service Worker customizado (`services/offlineWorker.js` injetado via plugin Vite em `vite.config.ts`). |
| **Tamanho real do acervo** | `data/bookMonsters.json` = **1.080 fichas** (225 Cartas Selvagens / 855 Extras; 79 com poderes; 664 com vantagens; 329 com complicações; 474 com tamanho explícito). Distribuição por livro: *Fantasia* (241), *Sci-Fi* (187), *Horror* (179), *Superpoderes* (102), *Deadlands* (87+8 = 95), *Crystal Heart* (80), *Arte da Guerra* (43+24 = 67), *Cidade do Sol & Vapor* (40+4 = 44), *Livro Básico* (43), *Pathfinder SW* (25), *Havenwood* (17). Também mapeia *Wiseguys* em `services/scenarioService.ts`. |
| **Identidade / ícone** | `public/bestiary-icon.svg` já é um emblema autoral lindo (olho âmbar-dourado sobre grimório aberto verde-esmeralda), criado no commit `af14353`. |
| **Sistema de temas atual** | `services/themeService.ts` tem apenas **8 temas acoplados ao modo** (4 Noturnos: `grimorio`, `floresta`, `horror`, `aco`; 4 Diurnos: `pergaminho`, `sertao`, `alvorada`, `marfim`). Trocar de modo força troca de tema via `THEME_PAIRS`. **Não existem 2 eixos independentes.** `components/ThemeModal.tsx` usa superfícies `stone-950`/`amber-*` fixas com overrides globais por atributo (`[class*="bg-stone-950"] { background-color: var(--bg-app) !important; }`) em `index.css`. |
| **Fontes já empacotadas** | `index.tsx` já importa offline: `@fontsource/inter` (400–700), `@fontsource/cinzel` (500–900), `@fontsource/cinzel-decorative` (700), `@fontsource/crimson-pro` (400/600/700 + itálico), `@fontsource/jetbrains-mono` (400/600). |
| **Busca e performance de bolso** | Paginação de 40 criaturas, busca global sem acentos (`services/catalogSearch.ts`), filtros avançados recolhidos, recentes, favoritos, agrupamento por cenário (`services/scenarioService.ts`) e referências contextuais offline (`data/rules/*.json`). |
| **Stat block SWADE atual** | `components/Bestiary.tsx` exibe retrato (`aspect-square`), selo simples de Carta Selvagem vs Extra, barra de 4 métricas planas (`Aparar`, `Resistência`, `Movimentação`, `Tamanho` — ainda sem escudos temáticos), painel de combate expansível (Abalado/Ferimentos), 5 atributos (`Agilidade`, `Astúcia`, `Espírito`, `Força`, `Vigor`) com borda esquerda colorida por passo de dado (`.die-d4`…`.die-d12`), perícias em chips roláveis, ataques parseados com botão `Atacar`/`Dano direto`, poderes, habilidades, vantagens, complicações e história (oculta no `playerViewMode`). |
| **Retratos reais inspecionados (amostras abertas)** | **1.126 arquivos `.webp` locais** em `public/portraits/` (**22,14 MB** no disco / ~25 MB em bloco; média **20,1 KB**, máx **104,4 KB**) + **28 pranchas-mestre** em `scripts/portrait-art/` (**13 MB**). Na amostra de 200 arquivos: 179 em `304×304` RGB e 21 em `573–640×640` RGB (revisados). **Amostras abertas visualmente:** `dragao-9195893128bf.webp`, `vampiro-anciao-1537d13267b5.webp`, `robo-diplomata-4bba638c2734.webp`, `bufalo-bisao-5e2c8a6b5a5a.webp`, `curupira-db35aa1015d8.webp`, `anansi-assistente-universal-3fa8a98cb6f8.webp` e a prancha `scripts/portrait-art/fantasy.webp` (4×4 sem moldura). **Descoberta crítica:** **NÃO são placeholders** — são ilustrações digitais ricas e finalizadas! Porém há **duas famílias visuais misturadas**: (a) a maioria (`304×304`) passa por `scripts/render-portraits.py` (linhas 664–678), que **queima uma moldura colorida com losangos nos pixels** (verde no dragão, magenta no vampiro, azul no robô, marrom no búfalo); (b) os revisados em alta (`curupira`, `anansi`) são *full-bleed* sem moldura queimada. Isso gera risco de conflito de cor e "moldura dupla" sobre os novos temas do app e do PDF. |
| **Modo arte para jogadores** | Já existe `components/PortraitGallery.tsx` (modal de galeria separada com busca e navegação) e `playerViewMode` no cabeçalho (oculta lore/segredos na ficha). **Falta:** toque direto no retrato da ficha abrir um **lightbox imersivo em tela cheia** (sem estatísticas, pronto para virar o celular para os jogadores). |
| **Exportação PDF atual** | `services/pdfService.ts` suporta `simple` (lista), `complete` (A4) e `card` (`70×120 mm`, 1 carta por página — não montado em grade recortável em A4). Tem apenas **2 temas** (`parchment`, `grimorio`), tipografia fixa (`times`/`helvetica`), **sem fundo A4 pintado**, **sem bordas vetoriais**, **sem escudos nem selo visual de Carta Selvagem** e **sem sanitizador `pdfSafe()`** (risco de mojibake para `—`, `→`, `−`, `×`, `◆`). |
| **Docs existentes** | `docs/IMPLANTATION_PLAN.md` (ainda cita "8 temas"), `docs/RETRATOS.md` (pipeline Pillow), `docs/REVISAO_USABILIDADE.md` e `docs/ATAQUES_E_CORRECOES_VISUAIS.md` (revisões de acessibilidade/contraste/teclado Android), `docs/APK_TESTES.md` (build manual via GitHub Actions). **Não existia roadmap mestre de alinhamento visual/temas/PDF.** |

### 1.3 Riscos mapeados (mitigação obrigatória)

1. **Quebra de regras, taxonomia ou dados SWADE:** Não alterar `data/bookMonsters.json`, `data/rules/*`, `services/monsterAttacks.ts`, `services/diceService.ts`, nem o termo **Astúcia**. Toda evolução visual deve consumir `Monster` via camadas de apresentação.
2. **Dupla moldura e choque de cores nos retratos atuais:** Como `scripts/render-portraits.py` desenha bordas coloridas e losangos diretamente no `.webp` (`304×304`), adicionar molduras ornamentadas grossas por cima pode parecer poluído. **Mitigação:** usar *moldura temática com `overflow-hidden` e leve zoom interno (`scale-[1.06]` opcional para retratos antigos com moldura fina)* **ou** regenerar na Onda 4 uma versão limpa *borderless* a partir das 28 pranchas-mestre de `scripts/portrait-art/` (elas já são *borderless* em fundo escuro!).
3. **Cache offline Web/PWA (`vite.config.ts` + `services/offlineWorker.js`):** Hoje `offlineAssets()` precacheia apenas `js|css|woff2?`, e o Service Worker aceita apenas `portraits/[a-z0-9-]+-[a-f0-9]{12}.webp`. **Se adicionarmos skins `.webp`/`.jpg`, o modo offline da web falhará sem atualizar esses dois arquivos.**
4. **Peso do APK Android (`com.bestiariodelendas.app`):** Os 1.126 retratos já somam ~22 MB no APK. Se colocarmos 19 temas × (~400 KB) = **+7,6 MB** (aceitável!) — mas se deixarmos PNGs pesados ou 40 fontes sem subset, o APK explode. **Mitigação:** orçamento rígido por tema (≤ 220 KB para skin do app + ≤ 250 KB para A4 do PDF em JPEG/WebP), `lazy` import para `pdf-a4-bg` (carregar só ao exportar PDF) e no máximo **~6–8 famílias `@fontsource` adicionais** com subsets `latin` + `latin-ext`.
5. **Performance de rolagem e busca em Android intermediário:** Nada de `backdrop-blur` pesado repetido dentro dos 40 itens paginados nem filtros SVG caros em cada linha. Adesivos de canto ficam **apenas** no `ThemeBackdrop` / moldura da ficha aberta / modal de exportação — **nunca** repetidos nos 40 cards da listagem.
6. **Acessibilidade (WCAG AA) e overrides CSS globais:** `index.css` tem seletores `[class*="bg-stone-950"]` com `!important`, o que pode brigar com novos temas e reduzir contraste no modo claro (regressão já corrigida no passado em `docs/REVISAO_USABILIDADE.md`). **Mitigação:** migrar gradualmente para variáveis semânticas (`--bl-*`) em paralelo com aliases de retrocompatibilidade, e rodar a auditoria Axe nos modos claro e escuro a cada onda.
7. **Fluxo de publicação e Capacitor:** Respeitar `pt-safe`/`pb-safe`, `adjustNothing` no teclado Android (`docs/ATAQUES_E_CORRECOES_VISUAIS.md`), botão voltar nativo (`useBackNavigation`), `scripts/render-portraits.py` com hash de 12 chars e build manual via `.github/workflows` (`Build Android APK`).
8. **Qualidade do PDF / WinAnsi:** Incluir `pdfSafe()` (padrão `Forja-2024`) antes de expandir templates, senão caracteres Unicode de `bookMonsters.json` (`—`, `−`, `→`, `◆`, `×`) aparecem corrompidos.

---

## 2. Arquitetura Visual Alvo (Padrão `Forja-2024` adaptado a SWADE)

### 2.1 Dois eixos independentes + Seletor agrupado

- **Eixo 1 — Iluminação:** `mode: 'diurno' | 'noturno'` (+ flag `followSystem?: boolean`), refletido em `html[data-mode="diurno|noturno"]` e `html.dark` (para utilitários Tailwind `dark:`).
- **Eixo 2 — Tema Visual:** `palette: ThemePalette` (20 opções em 5 grupos temáticos), refletido em `html[data-palette="<id>"]`.
- **Migração segura:** Quem já tem `swade_bestiary_theme_settings` salvo no `localStorage` é migrado sem perder preferência:
  - `grimorio` / `pergaminho` → `pulp` (com `mode` correspondente)
  - `floresta` / `alvorada` → `floresta`
  - `horror` → `horror`
  - `sertao` → `deadlands`
  - `aco` / `marfim` → `fantasia`
- **Superfícies escuras matizadas:** No modo `noturno`, **nenhum tema** usa `#111`/`#1f2937` genérico — `--bg-app`, `--bg-surface`, `--bg-card` e `--bg-subtle` recebem matiz sutil da paleta do tema (como no `Forja-2024` e nos atuais `floresta`/`horror`/`aco`).
- **Seletor em `ThemeModal.tsx`:** Adotar **grupos colapsáveis/abas ou seções (`ThemeGroup`)**, mini-card com 3 amostras de cor + prévia miniatura de escudo/dado + indicação visual de quais temas já têm **skin ilustrada** vs **SVG vetorial**, além de **reestilizar o próprio modal** usando variáveis do tema (eliminando `bg-stone-950` hardcoded).
- **Opcional de mestre (futuro):** *"Tema automático por cenário"* — quando ativado, abrir uma ficha de *Deadlands* ou *Horror* sugere/aplica sutilmente um destaque de cor do cenário (desligável, sem atrapalhar quem prefere tema fixo).

### 2.2 Equilíbrio beleza × velocidade (`THEME_SKINS` + 4 cantos)

Estrutura inspirada diretamente em `Forja-2024/src/utils/themeSkins.ts` e `ThemeBackdrop.tsx`:

- **Fallback vetorial instantâneo:** Todos os 19 temas não-limpos terão SVG leve de canto/textura inline no `ThemeBackdrop.tsx` (0 KB de rede, 60 fps imediato).
- **Skin ilustrada progressiva (`src/assets/themes/<id>/`):**
  - `page-bg.webp` fixo atrás da UI (`opacity` separada: **0.42–0.55 no Claro** e **0.12–0.20 + `brightness(0.75) contrast(1.2)` no Escuro**, com vinheta radial central limpa).
  - 4 adesivos RGBA transparentes (`corner-tl/tr/bl/br.webp`) com `pointer-events-none select-none no-print`:
    - Na **lista/catálogo**: renderizados no `ThemeBackdrop` (`showCorners`), **nunca** repetidos nos 40 cards de busca.
    - Na **ficha da criatura aberta**: `showCorners={false}` no backdrop para **não duplicar**; `cornerTl/Tr` ancorados no topo do card-cabeçalho da ficha (`-top-4 -left-2` / `-top-4 -right-2`, `w-14 sm:w-20`) e `cornerBl/Br` no rodapé do card da ficha (com `pb-14 sm:pb-20` reservado).
    - No **Padrão Limpo (`limpo`)**: zero `page-bg`, zero adesivos, foco total em contraste e bateria.
- **GPU & bateria:** `will-change` desnecessário evitado; imagens de fundo com `decoding="async"`; `prefers-reduced-motion` respeitado; `backdrop-blur` restrito ao header fixo e backdrop de modal.

### 2.3 Leitura relâmpago de combate SWADE na mesa

O stat block deve ser lido em **< 3 segundos** durante uma iniciativa explosiva (inclusive no celular com uma mão):

1. **Hierarquia imediata de Carta Selvagem vs Extra:**
   - **Carta Selvagem (`isWildCard === true` — 225 criaturas):** moldura dupla/filete metálico + faixa/selo icônico (estrela/coringa/crânio coroado em cor de destaque do tema, com contraste AA) + indicador discreto **3 Ferimentos + d6 Selvagem**.
   - **Extra (`!isWildCard` — 855 criaturas):** moldura limpa simples, selo discreto *"Extra · 1 Ferimento"*, sem poluição visual.
   - **Referência/Modelo (`referenceOnly`):** selo tracejado *"Modelo / Referência"* distinto de Extra.
2. **Faixa Vital em escudos temáticos (`theme-swade-shields`):**
   - **Movimentação (Pace)** — ícone de bota/seta + valor (`6`, `8`, `voo 12`).
   - **Aparar (Parry)** — **escudo heráldico vetorial** (`clip-path` ou SVG tematizável, equivalente ao `theme-ac-shield` do `Forja-2024`).
   - **Resistência (Armadura)** — **escudo blindado/hexágono** destacando o total em fonte display/mono grande e a armadura entre parênteses em *pill* menor (ex.: `11` `(3)`).
   - **Tamanho** — badge compacto `+2`, `0`, `-2` (com rótulo curto apenas se `size !== undefined` ou `0`).
   - Todos continuam clicáveis via `<ReferenceTerm>` (regras contextuais offline preservadas!).
3. **Atributos e Perícias em passos de dado (`d4`–`d12+`):**
   - Evoluir `.die-badge` para **caixas estilizadas `theme-stat-box`** com silhueta sutil do poliedro (`d4`, `d6`, `d8`, `d10`, `d12`, `d12+`) e hierarquia cromática de **intensidade/cor** calibrada nos modos claro e escuro (nunca ilegível no pergaminho!).
   - Chips de **Perícias** separados visualmente em *Perícia* (abre regra) + *Dado* (`tabular-nums`, botão de rolagem com alvo ≥ 44px em telas touch).
4. **Bloco tático separado com divisórias temáticas:**
   - **Armas e Ataques:** destaque para `Atacar` (cor de acento do tema com contraste AA garantido) vs `Dano direto`.
   - **Poderes / PP:** faixa própria com ícone arcano/psíquico, exibindo **PP** em badge numérico quando presente no texto e chips clicáveis de referência.
   - **Vantagens & Complicações:** duas colunas/grupos de *pills* distintos (positivo vs alerta/restrição).
   - **Habilidades Especiais:** filete lateral temático + título em fonte display + texto confortável em fonte de corpo.

### 2.4 Estratégia de artes de criaturas (aproveitando as 1.126 já existentes!)

- **Preservar o pipeline atual** (`public/portraits/*.webp` + `data/monsterPortraits.json` + hash de 12 chars + `scripts/render-portraits.py`) e **não** renomear ou quebrar os 1.126 retratos existentes.
- **Molduras temáticas de retrato:**
  - Classe `.theme-portrait-frame` adaptada por tema (ex.: canto chanfrado no *Sci-Fi*, selo postal/cera no *Dossiê*, arcos góticos no *Horror*, retícula HQ na *Era dos Vilões*, bamboo/laca no *Wuxia*).
  - **Opção inteligente para retratos `304×304` com borda queimada:** aplicar `overflow-hidden` + recorte interno leve (~`inset` ou `scale-[1.06]`) **apenas** quando detectado que a imagem usa moldura padrão (`width <= 320` ou metadado no manifest), evitando moldura dupla e choque de cor!
  - **A longo prazo (Onda 4):** flag opcional `--borderless` em `scripts/render-portraits.py` para gerar retratos *full-bleed* limpos diretamente das 28 pranchas-mestre em `scripts/portrait-art/`, deixando o enquadramento 100% sob controle do tema ativo do app e do PDF.
- **Fallback elegante por cenário/família (quando não houver arte ou falhar o carregamento):**
  - Substituir o `FALLBACK_MONSTER_IMAGE` SVG genérico único (que tem `"SWADE BESTIARY"` escrito em inglês e fundo fixo `#1c1917`) por **emblemas SVG temáticos sem texto**, gerados por combinação de `scenarioRuleCode()` + `classifyMonster()` (ex.: dracônico, morto-vivo, nave/robô, fera, cultista, pistoleiro, herói), respeitando as variáveis CSS do tema ativo no claro e no escuro.
- **Lazy loading e decodificação:** Manter `loading="lazy" decoding="async"` e `aspect-square` fixo (evita *layout shift* / pulo de rolagem). Pré-carregar apenas o retrato da ficha aberta.
- **Modo Arte em Tela Cheia para Jogadores (Player Lightbox):**
  - Toque direto no retrato dentro da ficha abre modal **fullscreen escuro (`z-[130]`)** exibindo **apenas a ilustração em máxima nitidez + botão fechar + botão opcional de mostrar/ocultar nome** — zero atributos, zero habilidades, zero lore, zero spoil! Ideal para virar o celular/tablet para os jogadores na mesa. Integrar com `useBackNavigation` (botão Voltar do Android fecha o lightbox primeiro).
  - *Bônus:* permitir navegar `< Anterior / Próximo >` dentro do encontro salvo atual (revelar múltiplos inimigos da cena!).

### 2.5 Exportação em PDF & Cartões de Encontro (tema independente!)

- **Seletor de tema do PDF independente do tema do app** (padrão `Forja-2024/PdfExportModal.tsx`): o usuário pode usar o app em *Noite / Cyberpunk* e exportar em *Clássico Pulp (A4 Claro)* para economizar tinta.
- **Sanitização obrigatória:** portar `pdfSafe()` do `Forja-2024` (mantendo acentos PT-BR e removendo glifos fora de Latin-1/WinAnsi).
- **4 formatos otimizados para mesa SWADE:**
  1. **Ficha A4 Pintada Completa** (`complete`): fundo `pdf-a4-bg.jpg` (embutido **uma única vez** via alias jsPDF e cache em memória), **zero texto dentro da arte**, `MARGIN = 12 mm`, `SAFE_BOTTOM = 282 mm`, bordas/escudos vetoriais de *Mov / Aparar / Resistência / Tamanho*, selo *Carta Selvagem vs Extra*, atributos em badges `d4–d12+`, faixa opaca atrás do rodapé.
  2. **Cartões de Criatura / Combate em Grade A4** (`cards-a4`): **4 cartões por página A4** (padrão Tarô/Poker `63×88 mm` ou `70×120 mm` com marcas de corte!), frente com arte + nome + escudos rápidos, verso opcional com estatísticas completas — pronto para imprimir, recortar e colocar no *shield* do Mestre ou em *sleeves*.
  3. **Carta Individual Digital** (`card`): mantém o formato atual `70×120 mm` para envio rápido no Discord/WhatsApp/VTT.
  4. **Lista Rápida do Mestre** (`simple`): tabela compacta e limpa em A4 para encontros grandes (opcional: `hideSecrets` integrado ao `playerViewMode`, e modo *"Economia de Tinta / P&B"* usando o tema `limpo`).
- **Atenção ao PDF no `noturno`:** oferecer aviso discreto ou toggle *"Fundo claro para impressão"* ao escolher um tema escuro para PDF.

---

## 3. Catálogo Mestre de 20 Temas (SWADE Multi-Cenários)

> **Convenção tipográfica (PT-BR verificado!):**
> - **[Empacotada]** = já instalada em `package.json` / `index.tsx` (`Cinzel`, `Cinzel Decorative`, `Crimson Pro`, `Inter`, `JetBrains Mono`).
> - **[Nova OFL]** = Google Font leve (licença SIL OFL) recomendada para instalar via `@fontsource/*` (subsets **`latin` + `latin-ext`**, verificando explicitamente `áàâãéêíóôõúüçÁÀÂÃÉÊÍÓÔÕÚÜÇ`).
> - Para evitar inchaço no APK, o catálogo reutiliza um conjunto curado de **~7 novas fontes OFL** (cerca de ~450–650 KB totais em woff2), combinadas de formas únicas com as 5 já empacotadas!
>
> **Novas fontes OFL sugeridas para instalar na Onda 2:**
> `Cormorant Garamond` *(display/literário)* · `EB Garamond` *(serifa clássica)* · `Playfair Display` *(editorial/noir/steampunk)* · `Barlow Condensed` *(tático/pulp/dossiê/HQ)* · `Chakra Petch` *(sci-fi/cyberpunk)* · `Space Grotesk` *(corpo geométrico moderno)* · `IBM Plex Mono` *(números técnicos)* — e, se desejar reforçar o sabor *Faroeste/Pulp*, avaliar `Rye` ou `Bitter` (peso único ~25–40 KB).

### Grupo 1 — Padrão & Clássico Pulp

#### 0. `limpo` — Padrão Limpo *(Minimalista / Economia de bateria)*
- **Cenários ideais:** Qualquer mesa; referência de acessibilidade máxima.
- **Claro:** Fundo `#F4F3EF` · Card `#FFFFFF` · Texto `#18181B` · Acento `#7F1D1D` · Secundário `#78716C`
- **Escuro:** Fundo `#0E1014` · Card `#171B22` · Texto `#ECEEF2` · Acento `#E05A4E` · Secundário `#94A3B8`
- **Trio tipográfico:** `Inter` [Empacotada] · `Inter` [Empacotada] · `JetBrains Mono` [Empacotada]
- **Vetores (molduras/divisórias/escudos):** Bordas finas `1px`, divisórias retas simples, escudos limpos com cantos suavemente arredondados.
- **4 quinas & PDF A4:** Sem adesivos nem imagem de fundo; PDF branco puro/cinza sutil para impressão rápida e econômica.

#### 1. `pulp` — Clássico Pulp / Papel Antigo *(FLAGSHIP #1 — Identidade principal SWADE)*
- **Cenários ideais:** *Livro Básico* (43), aventuras pulp/exploração, evolução de `grimorio` + `pergaminho`.
- **Claro:** Fundo `#F4E9D4` · Card `#FBF5E6` · Texto `#23170D` · Acento `#8C2D19` · Secundário `#B47B2B`
- **Escuro:** Fundo `#14100C` · Card `#211A13` · Texto `#F6ECD6` · Acento `#E8A84A` · Secundário `#C94A32`
- **Trio tipográfico:** `Cinzel` [Empacotada] · `Crimson Pro` [Empacotada] · `JetBrains Mono` [Empacotada]
- **Vetores:** Filetes duplos de borda chanfrada, divisória com losango central, escudos heráldicos em bronze/ouro velho (selos de cera no Carta Selvagem).
- **4 quinas (aquarela pulp):** Bússola e pena (TL) · Relíquia/lente de aumento e mapa enrolado (TR) · Pilha de diários de campo e selo de cera (BL) · Dólar/ficha de pôquer/dado poliédrico e chave antiga (BR).
- **PDF A4:** Papel envelhecido suave nas bordas, moldura cartográfica fina em sépia e dourado, miolo creme liso vazio.

#### 2. `forja` — Forja & Bigorna *(Tático de Mesa)*
- **Cenários ideais:** *Livro Básico*, encontros táticos pesados, mestres de combate.
- **Claro:** Fundo `#F1ECE8` · Card `#FAF7F5` · Texto `#1F1816` · Acento `#9A2B1F` · Secundário `#57534E`
- **Escuro:** Fundo `#110E0D` · Card `#1E1715` · Texto `#F2ECEA` · Acento `#F06449` · Secundário `#D69E2E`
- **Trio tipográfico:** `Barlow Condensed` [Nova OFL] · `Inter` [Empacotada] · `IBM Plex Mono` [Nova OFL]
- **Vetores:** Cantos chanfrados industriais com rebites sutis, divisória de barra de aço, escudos reforçados em formato *kite*.
- **4 quinas:** Bigorna e martelo com faíscas (TL) · Runas/marcas de têmpera e correntes (TR) · Fole e lingotes em brasa (BL) · Brasão de ferro batido com brasas sutis (BR).
- **PDF A4:** Moldura de metal escovado e cantoneiras de bronze nas margens externas, brasa sutil nos rodapés de canto.

---

### Grupo 2 — Fantasia & Mítico

#### 3. `fantasia` — Fantasia Épica / Medieval *(FLAGSHIP #2 — Maior acervo: 266 fichas!)*
- **Cenários ideais:** *Compêndio de Fantasia* (241) + *Pathfinder para Savage Worlds* (25). Evolui `aco` + `marfim`.
- **Claro:** Fundo `#F5F2EA` · Card `#FDFBF6` · Texto `#1C1B22` · Acento `#1E3A8A` · Secundário `#B4842B`
- **Escuro:** Fundo `#0D111C` · Card `#161E31` · Texto `#F1F5F9` · Acento `#D4AF37` · Secundário `#60A5FA`
- **Trio tipográfico:** `Cinzel` [Empacotada] · `Crimson Pro` [Empacotada] · `JetBrains Mono` [Empacotada]
- **Vetores:** Iluminura medieval, divisórias com flor-de-lis/espada minimalista, escudos normandos reais com borda dourada.
- **4 quinas:** Elmo alado e estandarte (TL) · Torreão/cálice dourado (TR) · Espada e pergaminho enrolado (BL) · Brasão real com dragãozinho estilizado (BR).
- **PDF A4:** Pergaminho marfim iluminado com arabescos azul-safira e dourado estritamente nas margens.

#### 4. `arcano` — Grimório Arcano
- **Cenários ideais:** Conjuradores, planos místicos, ordens de magos.
- **Claro:** Fundo `#F0F1FA` · Card `#F9F9FE` · Texto `#191833` · Acento `#3730A3` · Secundário `#0284C7`
- **Escuro:** Fundo `#0B0E1D` · Card `#161B36` · Texto `#E8EBFF` · Acento `#818CF8` · Secundário `#38BDF8`
- **Trio tipográfico:** `Cormorant Garamond` [Nova OFL] · `Crimson Pro` [Empacotada] · `JetBrains Mono` [Empacotada]
- **Vetores:** Arcos finos concêntricos e nós rúnicos nos cantos, divisórias com estrela de 8 pontas, escudos octogonais de cristal.
- **4 quinas:** Coruja astral com pena (TL) · Tomo flutuante e runas (TR) · Gato místico e velas (BL) · Astrolábio e cristais índigo (BR).
- **PDF A4:** Constelações finíssimas em azul-índigo e dourado sobre bordas em aquarela lavanda/marfim.

#### 5. `floresta` — Floresta / Silvestre *(FLAGSHIP #3 — Afinidade direta com o ícone do app!)*
- **Cenários ideais:** *Havenwood* (17), folclore brasileiro (*Curupira*), druidas e feras silvestres. Evolui `floresta` + `alvorada`.
- **Claro:** Fundo `#EEF4EE` · Card `#F8FAF5` · Texto `#122318` · Acento `#1E5C35` · Secundário `#8B6D38`
- **Escuro:** Fundo `#08130D` · Card `#112419` · Texto `#E9F7EE` · Acento `#52B788` · Secundário `#D4B46A`
- **Trio tipográfico:** `Cinzel` [Empacotada] · `EB Garamond` [Nova OFL] · `JetBrains Mono` [Empacotada]
- **Vetores:** Ramos finos de hera nos cantos, divisórias botânicas, escudos em formato de folha/madeira com aro de ouro fosco.
- **4 quinas (estilo validado no `Forja-2024`!):** Galho com hera e bolotas douradas (TL) · Folhagens, vaga-lumes e pequeno pássaro (TR) · Coruja e cogumelos silvestres (BL) · Raposa e samambaias (BR).
- **PDF A4:** Aquarela botânica em verde-musgo, sálvia e marfim *(pode servir como piloto de recorte das 4 quinas!)*.

#### 6. `geleira` — Geleira Ancestral
- **Cenários ideais:** Expedições árticas, gigantes do gelo, ruínas nórdicas congeladas.
- **Claro:** Fundo `#ECF4F9` · Card `#F8FCFF` · Texto `#0F2230` · Acento `#0369A1` · Secundário `#64748B`
- **Escuro:** Fundo `#07111A` · Card `#0F2233` · Texto `#E6F4FC` · Acento `#5BC0EB` · Secundário `#B8E3F8`
- **Trio tipográfico:** `Cinzel Decorative` [Empacotada] · `Inter` [Empacotada] · `JetBrains Mono` [Empacotada]
- **Vetores:** Ângulos cristalinos facetados, divisórias em floco geométrico, escudos hexagonais de gelo lapidado.
- **4 quinas:** Cristais de quartzo/gelo e pingentes (TL) · Galhos nevados e runas nórdicas (TR) · Coruja-das-neves e raposa polar (BL) · Montanha gélida e pegadas em neve (BR).
- **PDF A4:** Lavagem aquarelada em azul-gelo e prata com estalactites apenas na faixa superior/bordas externas.

#### 7. `mares` — Mares & Pirataria
- **Cenários ideais:** Campanhas náuticas, *50 Fathoms*-like, monstros marinhos e ilhas perdidas.
- **Claro:** Fundo `#EDF5F4` · Card `#FBF8F1` · Texto `#11282B` · Acento `#0E5A63` · Secundário `#B86F2E`
- **Escuro:** Fundo `#071418` · Card `#0E262E` · Texto `#E6F5F7` · Acento `#38B2AC` · Secundário `#E8A85A`
- **Trio tipográfico:** `Playfair Display` [Nova OFL] · `EB Garamond` [Nova OFL] · `JetBrains Mono` [Empacotada]
- **Vetores:** Moldura de corda náutica estilizada, divisórias com âncora/nó, escudos em timão/escudo de madeira e latão.
- **4 quinas:** Rosa dos ventos e ondas (TL) · Luneta de latão e tentáculo sutil (TR) · Âncora com corais (BL) · Baú entreaberto e conchas náuticas (BR).
- **PDF A4:** Carta náutica em aquarela turquesa e areia pálida com linhas de rumo bem suaves nas margens.

---

### Grupo 3 — Horror, Oculto & Folclore

#### 8. `horror` — Horror Gótico *(FLAGSHIP #4 — 179 fichas!)*
- **Cenários ideais:** *Compêndio de Horror* (179), vampiros, maldições e catedrais sombrias. Evolui `horror` atual.
- **Claro:** Fundo `#F4ECEE` · Card `#FCF6F7` · Texto `#231016` · Acento `#7F1D3A` · Secundário `#4B5563`
- **Escuro:** Fundo `#0D0609` · Card `#1E0E15` · Texto `#FCEFF2` · Acento `#E15B72` · Secundário `#B8A5AC`
- **Trio tipográfico:** `Cinzel Decorative` [Empacotada] · `Crimson Pro` [Empacotada] · `JetBrains Mono` [Empacotada]
- **Vetores:** Arcos ogivais góticos nos cantos, divisória de espinhos/ferro forjado, escudos pontiagudos de catedral.
- **4 quinas:** Corvo e grade de ferro gótico (TL) · Lua cheia e morcegos sutis (TR) · Candelabro derretido (BL) · Rosas secas e teia delicada (BR).
- **PDF A4:** Pedra cinza-azulada e vinho seco em aquarela lavada, arcos góticos nas bordas e miolo marfim-acinzentado limpo.

#### 9. `cosmico` — Cósmico / Aberrante
- **Cenários ideais:** Horror lovecraftiano, dimensões alienígenas, *cultos proibidos* e aberrações.
- **Claro:** Fundo `#EBF5F3` · Card `#F6FBF9` · Texto `#0D2426` · Acento `#0F766E` · Secundário `#7E22CE`
- **Escuro:** Fundo `#071014` · Card `#0E2026` · Texto `#E6FBF8` · Acento `#2DD4BF` · Secundário `#C084FC`
- **Trio tipográfico:** `Cormorant Garamond` [Nova OFL] · `Space Grotesk` [Nova OFL] · `IBM Plex Mono` [Nova OFL]
- **Vetores:** Linhas orgânicas assimétricas, divisória com olho estilizado minimalista, escudos com borda dupla prismática.
- **4 quinas:** Olho cósmico e névoa teal (TL) · Geometria impossível e constelações violeta (TR) · Esporos bioluminescentes e tentáculos discretos (BL) · Cogumelos etéreos e fenda astral (BR).
- **PDF A4:** Névoa teal/magenta desbotada nas margens externas com ranhuras de grimório antigo.

#### 10. `noite-mistica` — Halloween / Noite Mística
- **Cenários ideais:** Sessões temáticas de outubro, bruxaria leve, folclore urbano assombrado.
- **Claro:** Fundo `#F6EFEA` · Card `#FDF8F4` · Texto `#231426` · Acento `#B45309` · Secundário `#6B21A8`
- **Escuro:** Fundo `#100B17` · Card `#1E142B` · Texto `#FAF2E8` · Acento `#F97316` · Secundário `#C084FC`
- **Trio tipográfico:** `Cinzel Decorative` [Empacotada] · `Crimson Pro` [Empacotada] · `JetBrains Mono` [Empacotada]
- **Vetores:** Moldura de galhos retorcidos, divisória com lua crescente, escudos em formato de medalhão/lanterna.
- **4 quinas:** Galho seco e lua alaranjada (TL) · Chapéu/poção e estrelas (TR) · Abóboras esculpidas em aquarela (BL) · Gato preto e velas derretidas (BR).
- **PDF A4:** Outono crepuscular em lavanda suave e ocre queimado, ilustrações festivas somente nas quatro pontas.

---

### Grupo 4 — Cenários Pulp & Históricos

#### 11. `deadlands` — Faroeste Sombrio / Deadlands *(95 fichas!)*
- **Cenários ideais:** *Deadlands: O Oeste Estranho* (87+8). Evolui `sertao` atual.
- **Claro:** Fundo `#F3E7D3` · Card `#FBF3E4` · Texto `#241409` · Acento `#9A3412` · Secundário `#3F6212`
- **Escuro:** Fundo `#140D08` · Card `#24170F` · Texto `#F7EBDA` · Acento `#E07A3A` · Secundário `#67E8F9` *(toque pedra fantasma!)*
- **Trio tipográfico:** `Barlow Condensed` [Nova OFL] *(ou `Rye` opcional)* · `EB Garamond` [Nova OFL] · `JetBrains Mono` [Empacotada]
- **Vetores:** Moldura estilo *cartaz de procurado* refinado (cantos recortados), divisória de laço/estrela de xerife, escudos em formato de estrela/couro.
- **4 quinas:** Crânio de touro e corda (TL) · Lanterna e fumaça azulada de pedra fantasma (TR) · Cacto saguaro e ferradura (BL) · Revólver vintage/chapéu em aquarela (BR).
- **PDF A4:** Pergaminho de deserto queimado pelo sol nas margens, arame farpado finíssimo nas linhas laterais.

#### 12. `steampunk` — Sol a Vapor / Steampunk *(44 fichas!)*
- **Cenários ideais:** *Cidade do Sol & Vapor* (40+4), invenções vitorianas e dirigíveis.
- **Claro:** Fundo `#F3EDE2` · Card `#FBF7F0` · Texto `#241C13` · Acento `#8C5319` · Secundário `#2B6E68` *(azinhavre/cobre oxidado)*
- **Escuro:** Fundo `#120F0B` · Card `#211B13` · Texto `#F5EDE0` · Acento `#DDA15E` · Secundário `#5FA8A0`
- **Trio tipográfico:** `Playfair Display` [Nova OFL] · `Inter` [Empacotada] · `IBM Plex Mono` [Nova OFL]
- **Vetores:** Cantoneiras de latão com parafusos, divisórias de engrenagem minimalista, escudos tipo manômetro/válvula circular.
- **4 quinas:** Engrenagens de cobre e vapor (TL) · Óculos de aviador e bússola (TR) · Chaminé vitoriana e tubos de latão (BL) · Pequeno autômato/dirigível no horizonte (BR).
- **PDF A4:** Papel técnico sépia com marcações discretas de régua nas margens e cantos de latão em aquarela.

#### 13. `wuxia` — Lótus & Tinta / Wuxia *(67 fichas!)*
- **Cenários ideais:** *Arte da Guerra — Diário do Kui* (43+24), artes marciais e mitologia oriental.
- **Claro:** Fundo `#F6F2E9` · Card `#FCF9F3` · Texto `#1C1917` · Acento `#B91C1C` *(selo vermelhão)* · Secundário `#2D6A5B` *(jade)*
- **Escuro:** Fundo `#10100E` · Card `#1B1C18` · Texto `#F4EFE6` · Acento `#E55A4E` · Secundário `#68B8A2`
- **Trio tipográfico:** `Cormorant Garamond` [Nova OFL] · `Crimson Pro` [Empacotada] · `JetBrains Mono` [Empacotada]
- **Vetores:** Borda dupla de pincel seco (*sumi-e*), selos quadrados vermelhos, escudos em formato de placa de jade/tábua lacada.
- **4 quinas:** Ramos de ameixeira e pétalas (TL) · Nuvens clássicas em tinta nanquim (TR) · Flores de lótus sobre água (BL) · Bambu e pequena carpa/garça (BR).
- **PDF A4:** Papel de arroz com pinceladas *sumi-e* suaves nas bordas e espaço branco generoso no centro.

#### 14. `dossie` — 2ª Guerra / Dossiê de Campo
- **Cenários ideais:** *Weird Wars*, espionagem, campanhas militares históricas/pulp.
- **Claro:** Fundo `#ECE6D6` · Card `#F6F1E4` · Texto `#1E2118` · Acento `#4A5D23` *(verde-oliva)* · Secundário `#8B2626` *(carimbo)*
- **Escuro:** Fundo `#10130E` · Card `#1B2017` · Texto `#EAE7DC` · Acento `#9DB356` · Secundário `#D96859`
- **Trio tipográfico:** `Barlow Condensed` [Nova OFL] · `Inter` [Empacotada] · `IBM Plex Mono` [Nova OFL]
- **Vetores:** Abas de pasta kraft, divisórias tracejadas estilo ficha datilografada, escudos tipo dog-tag/placa metálica.
- **4 quinas:** Clipe de papel e fita adesiva (TL) · Selo de cera/bússola militar (TR) · Mapa topográfico dobrado (BL) · Binóculo e condecoração discreta (BR).
- **PDF A4:** Pasta de arquivo kraft com dobras suaves nas margens externas e moldura técnica limpa.

#### 15. `noir` — Noir / Investigação
- **Cenários ideais:** *Wiseguys*, máfia, detetives anos 1930–50, mistério urbano.
- **Claro:** Fundo `#EDEDEB` · Card `#F8F8F6` · Texto `#141619` · Acento `#991B1B` *(carmesim de pista)* · Secundário `#4B5563`
- **Escuro:** Fundo `#0B0D11` · Card `#141820` · Texto `#ECEDF0` · Acento `#F5B041` *(luz de poste)* · Secundário `#D9534F`
- **Trio tipográfico:** `Playfair Display` [Nova OFL] · `Inter` [Empacotada] · `IBM Plex Mono` [Nova OFL]
- **Vetores:** Filetes de jornal clássico, sombras em persiana bem sutis nas bordas, escudos tipo distintivo/recorte fotográfico.
- **4 quinas:** Chuva e poste de luz em nanquim (TL) · Fedora e sombra diagonal (TR) · Xícara de café/máquina de escrever (BL) · Clipe e lupa (BR).
- **PDF A4:** Papel jornal marfim-acinzentado com filetes editoriais P&B e um único toque de vermelho/âmbar.

---

### Grupo 5 — Futuros, Caos & Quadrinhos

#### 16. `pos-apocalipse` — Pós-Apocalipse / Ferrugem & Areia
- **Cenários ideais:** Estradas devastadas, mutantes, sobrevivência e sucata.
- **Claro:** Fundo `#EFE6DA` · Card `#F8F2EA` · Texto `#261A14` · Acento `#B45309` · Secundário `#57534E`
- **Escuro:** Fundo `#130E0B` · Card `#211813` · Texto `#F3E9DE` · Acento `#EA7A2C` · Secundário `#EAB308` *(faixa de risco)*
- **Trio tipográfico:** `Barlow Condensed` [Nova OFL] · `Space Grotesk` [Nova OFL] · `IBM Plex Mono` [Nova OFL]
- **Vetores:** Cantos cortados com faixa diagonal de alerta discreta, divisórias serrilhadas leves, escudos de chapa aparafusada.
- **4 quinas:** Placa metálica enferrujada e poeira (TL) · Corrente e engrenagem partida (TR) · Sucata/cacto ressecado (BL) · Barril/máscara em aquarela suja (BR).
- **PDF A4:** Bordas manchadas de poeira e ferrugem em aquarela seca, centro bem claro para impressão limpa.

#### 17. `scifi` — Sci-Fi Estelar / Alien *(FLAGSHIP #5 — 187 fichas!)*
- **Cenários ideais:** *Compêndio de Sci-Fi* (187), space opera, exploração planetária e xenos.
- **Claro:** Fundo `#EEF3F8` · Card `#F9FBFD` · Texto `#0F1E2E` · Acento `#0267A8` · Secundário `#D97706`
- **Escuro:** Fundo `#060C16` · Card `#0E1A2B` · Texto `#E6F1FC` · Acento `#38BDF8` · Secundário `#F5A623`
- **Trio tipográfico:** `Chakra Petch` [Nova OFL] · `Space Grotesk` [Nova OFL] · `IBM Plex Mono` [Nova OFL]
- **Vetores:** Cantos HUD chanfrados 45°, divisórias em linha de circuito minimalista, escudos hexagonais de energia/casco.
- **4 quinas:** Órbita planetária e nebulosa azul (TL) · Grade angular e estrela distante (TR) · Silhueta de casco metálico/satélite (BL) · Cristais alienígenas sutis (BR).
- **PDF A4:** Diagrama estelar em azul-ardósia e ciano bem suave nas margens externas (aspecto *blueprint* de nave).

#### 18. `cyberpunk` — Cyberpunk Neon
- **Cenários ideais:** *Sprawlrunners*, megacorporações, ciberimplantes e chuva ácida.
- **Claro:** Fundo `#F1EEF8` · Card `#FAF8FE` · Texto `#1B102E` · Acento `#B81874` · Secundário `#0284C7`
- **Escuro:** Fundo `#090612` · Card `#150D26` · Texto `#F3EEFF` · Acento `#FF4FA3` · Secundário `#22D3EE`
- **Trio tipográfico:** `Chakra Petch` [Nova OFL] · `Space Grotesk` [Nova OFL] · `JetBrains Mono` [Empacotada]
- **Vetores:** Linhas neon finas com chanfro duplo, divisórias de pulso digital, escudos em hexágono vazado com brilho sutil (apenas no escuro).
- **4 quinas:** Circuitos luminosos e chuva diagonal (TL) · Antena e hologramas geométricos abstratos (TR) · Cabos e prisma ciano/magenta (BL) · Grade em perspectiva sutil (BR).
- **PDF A4:** Moldura angular em ciano/magenta dessaturado para impressão legível sem desperdiçar toner.

#### 19. `herois` — Era dos Vilões / Quadrinhos *(182 fichas somadas!)*
- **Cenários ideais:** *Compêndio de Superpoderes* (102) + *Crystal Heart* (80), ação exagerada e vilões de capa.
- **Claro:** Fundo `#F6F2E8` · Card `#FFFFFF` · Texto `#111827` · Acento `#C81E1E` · Secundário `#1D4ED8` *(+ destaque `#EAB308`)*
- **Escuro:** Fundo `#0B0E18` · Card `#161C2E` · Texto `#F8FAFC` · Acento `#FACC15` · Secundário `#EF4444`
- **Trio tipográfico:** `Barlow Condensed` [Nova OFL] *(caixa alta/tracking pulp)* · `Space Grotesk` [Nova OFL] · `JetBrains Mono` [Empacotada]
- **Vetores:** Borda de painel de HQ (`2px` tinta preta/clara com sombra sólida deslocada `3px 3px 0`), divisória de raio/ziguezague sutil, escudos em emblema heróico.
- **4 quinas:** Retícula *halftone* e estrelas de impacto (TL) · Raios cinéticos em azul/amarelo (TR) · Silhueta estilizada de arranha-céus (BL) · Cristais/explosão gráfica limpa (BR).
- **PDF A4:** Página de gibi em papel creme com borda de nanquim e *halftone* discreto apenas nas margens externas.

---

### Resumo de cobertura dos livros reais do Bestiário

| Livro / Cenário (`data/bookMonsters.json` + `scenarioService.ts`) | Fichas | Tema principal sugerido | Alternativa |
|---|---:|---|---|
| Compêndio de Fantasia | 241 | `fantasia` | `floresta` / `arcano` |
| Compêndio de Sci-Fi | 187 | `scifi` | `cyberpunk` / `pos-apocalipse` |
| Compêndio de Horror | 179 | `horror` | `cosmico` / `noite-mistica` |
| Compêndio de Superpoderes | 102 | `herois` | `cyberpunk` |
| Deadlands (O Oeste Estranho + Compêndio) | 95 | `deadlands` | `pulp` |
| Crystal Heart | 80 | `herois` | `arcano` / `fantasia` |
| Arte da Guerra (Diário do Kui + ADG) | 67 | `wuxia` | `floresta` |
| Cidade do Sol & Vapor (Criador + Mortais) | 44 | `steampunk` | `pulp` |
| Livro Básico | 43 | `pulp` | `forja` / `limpo` |
| Pathfinder para Savage Worlds | 25 | `fantasia` | `floresta` |
| Havenwood | 17 | `floresta` | `fantasia` |
| Wiseguys *(referenciado)* | — | `noir` | `dossie` |

---

## 4. Convenção Exata de Assets & Regras de Produção

### 4.1 Skins de tema (app + PDF)

```text
src/assets/themes/<id>/         # (ou ./assets/themes/<id>/ na raiz, seguindo o repo atual)
├── page-bg.webp                # 720×960 px, WebP q=76–78 (≤ 60 KB) — fundo sutil atrás da UI
├── corner-tl.webp              # máx 320 px larg., WebP RGBA transparente q=82 (≤ 40 KB)
├── corner-tr.webp              # máx 320 px larg., WebP RGBA transparente q=82 (≤ 40 KB)
├── corner-bl.webp              # máx 320 px larg., WebP RGBA transparente q=82 (≤ 40 KB)
├── corner-br.webp              # máx 320 px larg., WebP RGBA transparente q=82 (≤ 40 KB)
└── pdf-a4-bg.jpg               # 1240×1754 px (A4 150 DPI, 3:4), JPEG q=80–82 (≤ 250 KB)
```

*(Opcional Fase 2+: `card-back.webp` 420×720 px para o verso dos cartões imprimíveis de encontro.)*

**Regras inegociáveis para todas as imagens geradas:**
- **ZERO texto, letras, siglas, números ou marcas d'água dentro da imagem** (tudo em PT-BR é renderizado dinamicamente pelo app/PDF).
- **Miolo central 100% vazio no PDF A4:** retângulo entre `12%–88%` de largura e `12%–85%` de altura deve ser papel liso uniforme, sem linhas, sem caixas, sem símbolos — nada escondido atrás de blocos de estatística.
- **Transparência RGBA real nos 4 adesivos** (`corner-*.webp`) — conferir canal alpha sem halo branco ou cinza antes de salvar (sobretudo para ficar impecável no **Modo Noturno**!).
- **Dica de fluxo produtivo (técnica validada no `Forja-2024`):**
  1. Gere **primeiro** o `pdf-a4-bg.jpg` (3:4, bordas limpas contra papel claro).
  2. Recorte os **4 cantos** a partir dele, remova o fundo liso para RGBA transparente com borda suave e otimize para `corner-tl/tr/bl/br.webp` (≤ 320 px).
  3. Reaproveite a textura de fundo limpa/suavizada para gerar o `page-bg.webp` (720×960) — garantindo **unidade artística 100% coerente** entre app e PDF!

### 4.2 Ilustrações de monstros (convivência + evolução)

```text
public/portraits/<slug>-<hash12>.webp    # Mantido! 1.126 arquivos já vinculados em data/monsterPortraits.json
scripts/portrait-art/*.webp              # Mantido! 28 pranchas-mestre 4×4 sem moldura queimada
data/monsterPortraits.json               # Mantido! Mapeamento id → arquivo com fingerprint de 12 chars
```

- **Novas artes de criatura (ou revisões em alta):** `640×640` (retrato quadrado) ou `640×480` (cena), **WebP q=82**, *full-bleed* **sem moldura desenhada nos pixels** e **zero texto**, para combinar perfeitamente com as molduras temáticas do app e do PDF.
- **Atualização obrigatória do Service Worker (`vite.config.ts` / `services/offlineWorker.js`):** incluir `webp|jpg|jpeg` gerados pelo Vite (hash no nome) na lista `FILES` do `offline.js`, mantendo os retratos sob cache sob demanda em `portraits/`.

---

## 5. Prompts Prontos (Flagships + Consistência de Monstros)

### 5.1 Prompt-base reutilizável para temas (A4 → recorte dos 4 cantos)

```text
A printable A4 Savage Worlds (SWADE) tabletop RPG bestiary border background illustration in [ESTILO: hand-painted watercolor / ink-and-wash / vintage technical watercolor].
Theme: [NOME E PALETA DO TEMA].

CRITICAL COMPOSITION RULES:
- The ENTIRE central rectangle (12% to 88% width, 12% to 85% height) MUST be completely EMPTY, plain, uniform very pale smooth paper with NO boxes, NO frames inside the center, NO lines, NO text, NO numbers, NO runes in the middle, NO watermarks.
- ALL decorative illustrations stay STRICTLY inside the OUTER BORDER margins so nothing gets covered by stat blocks.
- Upper-left corner: [ELEMENTO TL].
- Upper-right corner: [ELEMENTO TR].
- Bottom-left corner: [ELEMENTO BL].
- Bottom-right corner: [ELEMENTO BR].
- Clean crisp outer edges against the pale paper background (easy to isolate as transparent RGBA corner stickers).
- ZERO text anywhere in the image. No letters, no logos, no signatures.
```

### 5.2 Prompts específicos dos 5 temas flagship

- **`pulp` (Clássico Pulp / Papel Antigo):**
  - Estilo: *warm vintage pulp adventure watercolor and fine sepia ink*.
  - Paleta: *aged ivory paper, warm sepia, rust terracotta `#8C2D19`, antique brass gold `#B47B2B`*.
  - TL: *ornate brass pocket compass with subtle sepia map scroll and fountain pen*.
  - TR: *magnifying glass, coiled twine, and small amber wax seal*.
  - BL: *stack of worn leather field journals tied with strap*.
  - BR: *blank brass astrolabe ring, vintage key, and small polyhedral gem/die silhouette (no numbers)*.

- **`fantasia` (Fantasia Épica / Medieval):**
  - Estilo: *delicate illuminated manuscript watercolor with soft gold leaf accents*.
  - Paleta: *warm ivory parchment, heraldic royal blue `#1E3A8A`, antique gold `#B4842B`, faint slate stone*.
  - TL: *small heraldic knight helm with flowing blue pennant*.
  - TR: *miniature stone turret corner and golden chalice*.
  - BL: *crossed sword hilt and rolled parchment with blue ribbon*.
  - BR: *ornate medieval shield crest with subtle laurel leaves (blank face)*.

- **`floresta` (Floresta / Silvestre):**
  - Estilo: *delicate hand-painted botanical fairy-tale watercolor* (alinha com `Forja-2024/elfico` e com o ícone do app!).
  - Paleta: *pale sage-cream paper, deep moss green `#1E5C35`, warm walnut brown `#8B6D38`, soft amber highlights*.
  - TL: *curving mossy oak branch with ivy leaves and two golden acorns*.
  - TR: *delicate fern fronds, tiny glowing fireflies, and a perched songbird*.
  - BL: *wise tawny owl resting near small woodland mushrooms and roots*.
  - BR: *curious red fox nestled among soft ferns and wildflowers*.

- **`horror` (Horror Gótico):**
  - Estilo: *moody gothic ink-and-watercolor wash on pale misty paper*.
  - Paleta: *cold mist-ivory paper, deep burgundy wine `#7F1D3A`, weathered slate `#4B5563`, antique iron*.
  - TL: *perched raven beside a delicate wrought-iron gothic arch*.
  - TR: *crescent/full pale moon behind thin bare branches and tiny bat silhouettes*.
  - BL: *ornate melted brass candelabra with faint warm flame glow*.
  - BR: *dried dark burgundy roses intertwined with a whisper-thin cobweb*.

- **`scifi` (Sci-Fi Estelar / Alien):**
  - Estilo: *clean retro-futuristic blueprint watercolor with crisp technical cyan ink*.
  - Paleta: *very pale ice-white paper, deep orbital blue `#0267A8`, crisp cyan `#38BDF8`, subtle amber `#D97706`*.
  - TL: *curved planetary horizon line, small orbital rings, and faint starry wash*.
  - TR: *minimal geometric star-chart corner brackets and compass crosshair (no numbers)*.
  - BL: *brushed titanium corner plating with tiny glowing amber indicator dots*.
  - BR: *cluster of translucent pale-blue alien crystals emerging from smooth rock*.

*(Para os demais temas — `deadlands`, `steampunk`, `wuxia`, `dossie`, `noir`, `cosmico`, `noite-mistica`, `geleira`, `mares`, `pos-apocalipse`, `cyberpunk`, `herois`, `forja` — basta preencher `[ELEMENTO TL/TR/BL/BR]` da Seção 3 no prompt-base da Seção 5.1.)*

### 5.3 Prompt-padrão de consistência para novas artes de monstros (sem moldura!)

```text
High-detail painted digital RPG creature illustration of [NOME/DESCRIÇÃO FIEL À FICHA SWADE], set in [CENÁRIO/AMBIENTE: e.g., misty pine forest / Victorian steam alley / dusty cursed desert / starship corridor].
Style: painterly pulp fantasy/adventure concept art, dramatic rim lighting, rich textures, clear silhouette centered with generous breathing room inside a square 1:1 composition (safe for portrait card crops).
CRITICAL: FULL-BLEED scene with NO border, NO card frame, NO decorative corners, NO text, NO numbers, NO watermarks, NO UI badges baked into the image.
```

*(Observação: preservar a diretriz do repositório para criaturas-aranha — estilo amigável/arredondado com dois olhos conforme `docs/RETRATOS.md`.)*

---

## 6. Checklist de Evolução de Código (sem quebrar dados/regras)

- [x] **Temas & Eixos Independentes** (`services/themeService.ts` + migração `localStorage`):
  - [x] Separar `mode: 'diurno' | 'noturno'` de `palette: ThemePalette` (20 temas em 5 `ThemeGroup`).
  - [x] Garantir migração transparente de chaves antigas (`grimorio`/`pergaminho` → `pulp`, `alvorada` → `floresta`, `sertao` → `deadlands`, `aco`/`marfim` → `fantasia`).
  - [x] Atualizar `html[data-palette]` + `html[data-theme]` + `html.dark` / `html[data-mode]` em paralelo para compatibilidade com CSS e testes existentes.
- [x] **Skins & Fallback Vetorial** (`services/themeSkins.ts` + `components/ThemeBackdrop.tsx`):
  - [x] Criar registry `THEME_SKINS` com `pageBg`, `cornerTl/Tr/Bl/Br`, `pdfBgA4`, `pdfCardBorderRgb`, `pdfCardBgRgb`.
  - [x] Implementar fallback SVG leve para todos os 19 temas não-limpos.
  - [x] Garantir `showCorners={false}` na tela de criação e `pointer-events-none select-none no-print` em todas as camadas decorativas (na ficha aberta, `cornerTl/Tr/Bl/Br` ficam ancorados na moldura da ficha).
- [x] **Refatoração do `ThemeModal.tsx`:**
  - [x] Remover `bg-stone-950` / `amber-*` hardcoded (seguir variáveis do tema ativo).
  - [x] Agrupar os 20 temas por `ThemeGroup`, com swatch duplo, selo *"Ilustrado"* vs *"Vetorial"* e toggle separado Claro/Escuro + *"Seguir sistema"*.
- [ ] **Stat Block SWADE de Leitura Relâmpago (`components/Bestiary.tsx` + `index.css`):**
  - [x] Selo/moldura clara de **Carta Selvagem** (`.theme-wildcard-frame`, indicação 3 Ferimentos · d6 Selvagem) vs **Extra** vs **Referência** (borda tracejada).
  - [x] Escudos temáticos (`.theme-swade-shield`) para **Aparar** e **Resistência** + cards limpos para **Movimentação** e **Tamanho**.
  - [x] Evoluir `.die-badge` para `.theme-stat-box` calibrado nos modos claro e escuro (com sombra HQ em `herois`).
  - [ ] Destacar **Poderes / PP**, **Vantagens**, **Complicações** e **Habilidades Especiais** com divisórias temáticas refinadas (Onda 2).
  - [x] Preservar `<ReferenceTerm>` e botões com alvo touch ≥ 44px.
- [ ] **Tipografia Dinâmica:**
  - [ ] Instalar pacote enxuto de ~6–7 Google Fonts OFL (`@fontsource/*`) na Onda 2.
  - [ ] Associar `--font-display`, `--font-body` e `--font-dice` por tema (mantendo opção do usuário de sobrepor para *"Tático & Nítido"* / *"Apenas leitura"* para acessibilidade).
- [ ] **Artes & Modo Jogadores:**
  - [x] Substituir `FALLBACK_MONSTER_IMAGE` com texto em inglês (`"SWADE BESTIARY"`) por emblema SVG limpo sem texto alinhado à identidade do app.
  - [ ] Evoluir o fallback para variantes temáticas por cenário/família (Onda 2).
  - [x] Adicionar **Lightbox Fullscreen sem estatísticas** ao tocar no retrato da ficha aberta (integrado ao `useBackNavigation` do Android e toggle opcional de mostrar/ocultar nome).
  - [x] Moldura `.theme-portrait-frame` aplicada ao retrato da ficha.
  - [ ] Flag `--borderless` opcional em `scripts/render-portraits.py` (para regeneração limpa na Onda 4).
- [ ] **Exportação PDF & Cartões (`services/pdfService.ts` + `PrintModal` / `SingleMonsterPdfModal`):**
  - [x] Portar `pdfSafe()` do `Forja-2024` (preservar acentos PT-BR, evitar mojibake).
  - [x] Seletor de **tema do PDF independente** do tema do app com as 20 paletas (modo papel claro por padrão para impressão).
  - [x] Faixa visual de combate (`MOV / APARAR / RESIST. / TAM.`) e dupla moldura vetorial no PDF.
  - [ ] Cache em memória + alias único jsPDF para `pdf-a4-bg.jpg` (Onda 3, junto aos assets flagship).
  - [ ] Novo formato **Grade de Cartões em A4 (`cards-a4`)** com marcas de corte e verso opcional (Onda 3).
  - [x] Atualizar `docs/IMPLANTATION_PLAN.md` (substituindo referência antiga a "8 temas").
- [ ] **Offline / Capacitor:**
  - [x] Atualizar `vite.config.ts` (`offlineAssets`) para precachear `.webp/.jpg/.jpeg/.png` emitidos pelo Vite.
  - [ ] Conferir peso final de `dist/` e APK após gerar as skins flagship da Onda 3.

---

## 7. Plano de Execução em Ondas (Onda 0 → Onda 4)

### Onda 0 — Fundação & Diagnóstico *(concluída)*
- [x] Inspeção de `Forja-2024` e `BestiarioSwade` (código, assets reais e histórico Git).
- [x] Criação deste roadmap mestre (`docs/roadmap_temas_e_artes.md`).
- [x] Lista inicial de 20 temas aprovada com execução imediata da Onda 1.

### Onda 1 — Arquitetura de Temas (2 eixos), 20 Paletas & Fallbacks Vetoriais *(concluída)*
- [x] Implementar `services/themeService.ts` (20 temas em 5 grupos, Claro/Escuro independentes, migração segura do `localStorage` mantendo aliases legados).
- [x] Implementar `services/themeSkins.ts` + `components/ThemeBackdrop.tsx` com fallback vetorial leve para os 19 temas não-limpos.
- [x] Reestilizar `components/ThemeModal.tsx` usando variáveis do tema ativo e agrupamento por `ThemeGroup`.
- [x] Atualizar `vite.config.ts` para precachear assets `.webp/.jpg/.jpeg/.png` de skins offline.
- [x] Escrever testes unitários `tests/themes.test.mjs` (`npm run test:themes`) — 5/5 passando.
- [x] Correções críticas antecipadas: `pdfSafe()`, seletor independente das 20 paletas no PDF, fallback SVG sem texto em inglês, escudos SWADE, moldura Carta Selvagem, `.theme-stat-box` e Lightbox fullscreen de arte para jogadores.

### Onda 2 — Tipografia OFL Extra & Acabamento Fino SWADE
- [ ] Instalar o lote enxuto de `@fontsource/*` (`latin` + `latin-ext`) e validar acentuação PT-BR (`áàâãéêíóôõúüç`) em cada tema.
- [ ] Refinar divisórias temáticas de **Poderes / PP**, **Vantagens**, **Complicações** e **Habilidades Especiais** em `components/Bestiary.tsx`.
- [ ] Evoluir `FALLBACK_MONSTER_IMAGE` com variantes SVG por cenário/família.
- [ ] Validar contraste AA (Axe), `320/390/768/1440 px`, Playwright e teclado Android.

### Onda 3 — PDF A4 Pintado, Cartões em Grade & Skins Flagships
- [ ] Implementar cache/alias de fundo A4 (`pdf-a4-bg.jpg`) e formato `cards-a4` (grade imprimível com marcas de corte e verso opcional).
- [ ] Gerar e otimizar os **5 temas flagship** (A4 → recorte das 4 quinas RGBA → `page-bg.webp`): `pulp`, `fantasia`, `floresta`, `horror`, `scifi`.
- [ ] Validar tamanho final de `dist/` / APK e desempenho offline no WebView Android.

### Onda 4 — Expansão Completa das Skins & Retratos *Borderless*
- [ ] Gerar e otimizar em lotes os **14 temas restantes**:
  - Lote A (cenários com mais fichas): `deadlands`, `herois`, `wuxia`, `steampunk`.
  - Lote B (atmosfera/investigação): `arcano`, `cosmico`, `noite-mistica`, `dossie`, `noir`.
  - Lote C (biomas & extremos): `forja`, `geleira`, `mares`, `pos-apocalipse`, `cyberpunk`.
- [ ] Implementar flag opcional `--borderless` em `scripts/render-portraits.py` para regenerar retratos limpos das 28 pranchas-mestre de `scripts/portrait-art/` (eliminando molduras queimadas de cor divergente).
- [ ] Revisar em aparelho Android real: rolagem, bateria, conforto em mesa noturna/diurna, botão Voltar e exportação PDF offline.

---

## 8. Comandos de Verificação & Testes Reais do Projeto

Ao final de **cada onda**, executar a bateria do workflow `Build Android APK` + testes de temas:

```bash
npm run test:themes
npm run test:back
npm run test:templates
npm run test:combat
npm run test:references
python3 -m unittest discover -s tests -v
npx --no-install tsc --noEmit
npm run build
```

**Última execução validada (Onda 1 + correções críticas):**
- `npm run test:themes`: **5/5** ✅
- `npm run test:back`: **5/5** ✅
- `npm run test:templates`: **6/6** ✅
- `npm run test:combat`: **9/9** ✅
- `npm run test:references`: **8/8** ✅
- `python3 -m unittest discover -s tests -v`: **4/4** ✅
- `npx --no-install tsc --noEmit`: **0 erros** ✅
- `npm run build`: **sucesso** (`dist/offline.js` gerado em 7,57 s) ✅

Quando houver Vite/Playwright disponíveis, rodar também os testes de navegador:
- `tests/usability.browser.mjs` (busca, paginação, aparência claro/escuro, sem overflow em 320/390/768/1440 px)
- `tests/combat.browser.mjs` (fluxo de ataque e leitura tática)
- `tests/portraitGallery.browser.mjs` (galeria e prévia de retratos)
- `tests/androidBack.browser.mjs` (pilha do botão Voltar do Android / Lightbox / modais)
- `tests/rulesReference.browser.mjs` (cliques de `<ReferenceTerm>` dentro da ficha)
- `tests/templates.browser.mjs` e `tests/reviewFixes.browser.mjs`

**Critério de aceite visual antes de fechar qualquer lote:**
- Zero erros de TypeScript, unitários ou build.
- Contraste AA verificado nos modos **Claro** e **Escuro** (sem texto invisível sobre fundos em aquarela).
- Zero sobreposição de adesivos sobre texto, botões ou áreas seguras (`pt-safe` / `pb-safe`).
- Zero texto dentro das imagens de tema/PDF e transparência RGBA real nos 4 cantos.
- PDF gerado com zero texto atrás de ilustrações, acentos PT-BR íntegros e sem vazamento de margem.
