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
