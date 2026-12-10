# Retratos do bestiário

## Plano executado

1. Inventariar todas as fichas distribuídas com o app pelos seus IDs, incluindo as entradas de referência.
2. Escolher uma base visual a partir do nome, do tipo e da descrição da ficha. Examinar habilidades, poderes e cenário para definir o ambiente, os detalhes e a composição.
3. Gerar um WebP distinto por ficha, ligar cada arquivo ao ID e conferir a exibição em ficha, listagem, PDF e modo offline.

O [inventário visual](ANALISE_RETRATOS.tsv) registra as escolhas individuais. Quando a ficha oferece poucas informações sobre a aparência, o retrato é uma interpretação do cenário. Criaturas relacionadas podem compartilhar uma ilustração-base. Cada montagem tem enquadramento, ambiente, cor e acabamento definidos a partir da ficha. Os retratos enviados pelo usuário nas suas criações continuam armazenados localmente.

Os arquivos distribuídos ficam em `public/portraits`, associados aos IDs em `data/monsterPortraits.json`. O APK leva o conjunto inteiro. O site carrega os retratos conforme a navegação e os guarda para uso offline depois do primeiro acesso com conexão.

## Regenerar o conjunto

O renderizador usa Python com Pillow e as pranchas originais mantidas em `scripts/portrait-art`. Rode a partir da raiz do repositório.

```sh
./node_modules/.bin/esbuild services/monsterData.ts --bundle --platform=node --format=esm --outfile=/tmp/bestiario-catalogo.mjs
node --input-type=module -e "import { monsters } from '/tmp/bestiario-catalogo.mjs'; import { writeFileSync } from 'node:fs'; writeFileSync('/tmp/bestiario-catalogo.json', JSON.stringify(monsters));"
python3 scripts/render-portraits.py /tmp/bestiario-catalogo.json scripts/portrait-art --analysis docs/ANALISE_RETRATOS.tsv
```

Para incluir uma criatura nova, revise a composição no inventário antes de distribuir os arquivos. O nome do arquivo inclui uma impressão digital da imagem para que atualizações usem a versão correta no cache.

## Referências das ilustrações revisadas

- O Curupira está em pé e de perfil, com os pés voltados para trás. A pesquisa consultou uma escultura no Jardim Botânico Plantarum e a representação ilustrada da lenda. [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Jardim_Bot%C3%A2nico_Plantarum_11.jpg) · [Toda Matéria](https://www.todamateria.com.br/curupira/)
- O Fofão usa o cabelo de lã, o rosto moldado e o macacão jeans do brinquedo da Mimo. A pesquisa comparou fotos do personagem de Orival Pessini com fotos do brinquedo. [Personagem](https://commons.wikimedia.org/wiki/File:Fofao_(cropped).JPG) · [Boneco dos anos 1980](https://televisao.uol.com.br/noticias/redacao/2015/09/11/no-video-show-fofao-esclarece-mito-do-boneco-com-punhal-dos-anos-80.htm) · [Foto de referência do boneco](https://segredosdomundo.r7.com/boneco-fofao/)
- As fichas com ilustrações de aranha e as criaturas com nome de aranha usam uma mascote arredondada, sem pelos e com dois olhos.

## Revisão de cenário e equipamento

As fichas foram comparadas com os textos do SWADE Builder. A revisão usa os IDs e as linhas de origem do catálogo para distinguir criaturas de nomes parecidos. Cor, iluminação e pose são escolhas de ilustração quando a ficha deixa esses detalhes em aberto.

| Fichas | Detalhe usado na arte | Origem no SWADE Builder |
| --- | --- | --- |
| Anão e Anão espacial | O anão clássico mantém a cota de malha. A versão espacial usa traje, cibernética nas pernas e equipamento de mineração. | [Fantasia, linha 13892](https://github.com/Chimiasama/MyApplication/blob/6184cd3f3c1fd8a0e938b8d8770433b15e696476/docs/swade_fantasia#L13892) · [Ficção Científica, linha 15952](https://github.com/Chimiasama/MyApplication/blob/6184cd3f3c1fd8a0e938b8d8770433b15e696476/docs/swade_scifi#L15952) |
| Adepto e Mestre Cavaleiro Psíquico | Ambos usam armadura com pele de energia e katana. A telecinese do mestre orienta os detalhes da sua cena. | [Ficção Científica, linhas 16884 a 16937](https://github.com/Chimiasama/MyApplication/blob/6184cd3f3c1fd8a0e938b8d8770433b15e696476/docs/swade_scifi#L16884-L16937) |
| Criaturas e personagens de Ficção Científica | A anatomia, o equipamento e o ambiente seguem a ficha. Isso diferencia a lesma do amplificador em forma de lula, o robô de guerra dos Eliminadores e os tazanianos felinos da tripulação humana. | [Ficção Científica](https://github.com/Chimiasama/MyApplication/blob/6184cd3f3c1fd8a0e938b8d8770433b15e696476/docs/swade_scifi) |
| Tecnomago, Centurião e Guerreiro Ancestral | Armadura expedicionária com circuito de ressonância, autômato pesado com lança e escudo grande, e autômato de armadura grega, respectivamente. | [Cidade do Sol e Vapor, Livro do Criador](https://github.com/Chimiasama/MyApplication/blob/6184cd3f3c1fd8a0e938b8d8770433b15e696476/docs/swade_csv_livro_do_criador) |
| Anansi, Hanuman, Hugin e Sleipnir | Assistente de laboratório com dois olhos e membros manipuladores, guarda-costas primata com duas lâminas, ave de espionagem e cavalo mecânico, respectivamente. | [Cidade do Sol e Vapor, Livro dos Mortais](https://github.com/Chimiasama/MyApplication/blob/6184cd3f3c1fd8a0e938b8d8770433b15e696476/docs/swade_csv_livro_dos_mortais#L8713-L8849) |
| Golens de palha, osso e vidro | Espantalho com forcado, construto de quatro braços com espadas e guerreiro de vitral com escudo e espada. | [Fantasia, linhas 17905 a 18036](https://github.com/Chimiasama/MyApplication/blob/6184cd3f3c1fd8a0e938b8d8770433b15e696476/docs/swade_fantasia#L17905-L18036) |

## Revisão de Horror, arraias e Arte da Guerra

| Fichas | Detalhe usado na arte | Referência |
| --- | --- | --- |
| Agente Governamental, Tenente, Policial, Segurança e SWAT | Terno e óculos escuros para a investigação federal, uniforme e equipamento contemporâneo conforme cada função. | [SWADE Builder, Horror, linhas 13936–14035](https://github.com/Chimiasama/MyApplication/blob/6184cd3f3c1fd8a0e938b8d8770433b15e696476/docs/swade_horror#L13936-L14035) |
| Boneco de Corda, Boneco de Ventríloquo e Golem Marionete | Bobo da corte sobre a mola de uma caixa com chave lateral, boneco de madeira com mandíbula articulada e marionete suspensa por fios. A chave e a mandíbula são detalhes de desenho inspirados em peças tradicionais. | [SWADE Builder, Horror, linhas 8336–8415](https://github.com/Chimiasama/MyApplication/blob/6184cd3f3c1fd8a0e938b8d8770433b15e696476/docs/swade_horror#L8336-L8415) · [Caixa de mola](https://en.wikipedia.org/wiki/Jack-in-the-box) · [Ventriloquia](https://en.wikipedia.org/wiki/Ventriloquism) |
| Ama-no-jaku, Noppera-bo, Kuchisake-onna e Rokurokubi | Diabrete que se disfarça, figura sem rosto, mulher com máscara médica e cabeça que se separa do corpo à noite. O Rokurokubi segue a versão descrita na ficha de Horror. | [SWADE Builder, Horror](https://github.com/Chimiasama/MyApplication/blob/6184cd3f3c1fd8a0e938b8d8770433b15e696476/docs/swade_horror) · [Amanojaku](https://yokai.com/amanojaku/) · [Nopperabō](https://yokai.com/nopperabou/) · [Kuchisake-onna](https://yokai.com/kuchisakeonna/) · [Rokurokubi](https://yokai.com/rokurokubi/) |
| Veículos, objetos e criaturas de Horror | Sedã assombrado, carruagem vitoriana, quadro com moldura, grimório cuja capa é viva e demais formas identificáveis pelo texto da ficha. | [SWADE Builder, Horror](https://github.com/Chimiasama/MyApplication/blob/6184cd3f3c1fd8a0e938b8d8770433b15e696476/docs/swade_horror) |
| Arraia Fractal e Arraia-Trovão | Silhuetas de arraia com nadadeiras triangulares e caudas longas, voando acima do solo. A Fractal exibe padrões hipnóticos e a Trovão, farpas e descargas elétricas na cauda. | [SWADE Builder, Ficção Científica, linhas 16161–16225](https://github.com/Chimiasama/MyApplication/blob/6184cd3f3c1fd8a0e938b8d8770433b15e696476/docs/swade_scifi#L16161-L16225) · [NOAA Fisheries](https://www.fisheries.noaa.gov/species/giant-manta-ray) |
| Basabasa, Gatoruja e Escorpiodilo | Ave de carga ou guerra incapaz de voar, felino alado com bico e híbrido de pântano com traços de crocodilo e escorpião. O Escorpiodilo segue o estilo amigável de dois olhos escolhido para os bichos com traços de aranha. | [SWADE Builder, Diário do Kui, linhas 249–417](https://github.com/Chimiasama/MyApplication/blob/6184cd3f3c1fd8a0e938b8d8770433b15e696476/docs/swade_adg_diario_do_kui#L249-L417) |

## Revisão de Crystal Heart, elfos e anatomia

| Fichas | Detalhe usado na arte | Referência |
| --- | --- | --- |
| Agente com Coração de Cristal e agentes da Syn | Roupa de expedição e cristal em um suporte biotecnológico no peito. Ivan tem prótese e mecanismo de troca de cristais. Huna aparece como topógrafo com o suporte coberto pela roupa. | [Crystal Heart RPG](https://www.uptofourplayers.com/crystal-heart-rpg/) · [SWADE Builder, descrição do suporte](https://github.com/Chimiasama/MyApplication/blob/6184cd3f3c1fd8a0e938b8d8770433b15e696476/docs/swade_crystal_heart#L4411-L4448) |
| Fauna de Crystal Heart | Taktak é lagartixa, Zapacha é roedor de pelagem loira e Texlobo é um grupo de três texugos em disfarce de lobo. Os leviatãs têm corpo de baleia e escalas diferentes. O Urso Sisífio rola com o próprio corpo. | [SWADE Builder, Crystal Heart](https://github.com/Chimiasama/MyApplication/blob/6184cd3f3c1fd8a0e938b8d8770433b15e696476/docs/swade_crystal_heart#L14548-L15098) · [Caranguejo-orangotango](https://en.wikipedia.org/wiki/Achaeus_japonicus) |
| Elfos de Fantasia | Lança e cota de malha para o lanceiro, pedra de poder para os magos, arco para os arqueiros. Os altos elfos aparecem em cidade, e os elfos da floresta, em mata. | [SWADE Builder, Fantasia, linhas 16615–16724](https://github.com/Chimiasama/MyApplication/blob/6184cd3f3c1fd8a0e938b8d8770433b15e696476/docs/swade_fantasia#L16615-L16724) |
| Criaturas de Fantasia | Os dragões mostram idades diferentes, a fênix é uma ave de penas flamejantes, o Pégaso tem asas emplumadas, e as nagas têm cabeça humana e corpo de serpente sem braços. O Arbusto-sereia é um arbusto carnívoro que emite um zumbido hipnótico. | [SWADE Builder, Fantasia](https://github.com/Chimiasama/MyApplication/blob/6184cd3f3c1fd8a0e938b8d8770433b15e696476/docs/swade_fantasia) |
| Algas Marinhas Demoníacas e Cavalo Esquelético | Vegetação marinha escura e viscosa com olhos amarelos e espinhas de peixe na água, e um esqueleto inequivocamente equino. | [SWADE Builder, Horror, linhas 7606–7635](https://github.com/Chimiasama/MyApplication/blob/6184cd3f3c1fd8a0e938b8d8770433b15e696476/docs/swade_horror#L7606-L7635) · [Cavalo esquelético](https://github.com/Chimiasama/MyApplication/blob/6184cd3f3c1fd8a0e938b8d8770433b15e696476/docs/swade_horror#L10797) |
