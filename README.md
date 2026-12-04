# DevOpsAgro

Central de operações agrícolas em português para acompanhar equipe, máquinas, ordens de trabalho, abastecimentos, cargas, pesagem, vistorias e margem por talhão. O cenário de demonstração usa dados fictícios e persiste as alterações no navegador.

## Executar a demonstração

A pasta `dist/` contém a aplicação pronta, as fotografias, os recursos visuais e o caderno do fundador. Com Python 3 instalado, rode na raiz do projeto:

```sh
python -m http.server 8000 --directory dist
```

Abra **http://localhost:8000**. O caderno está em **/caderno.pdf** e **/caderno.html**.

## Desenvolver

Use Node.js 22 ou superior. Instale as dependências travadas e gere o bundle de interface:

```sh
npm ci
npm run build
node --test test/*.cjs
```

O modelo operacional está em `dist/model.js`. A navegação e os fluxos de registro estão em `dist/app.js`. Os componentes animados são mantidos em `src/`. A representação no Canvas usa dados do cenário. GPS, meteorologia e ponto oficial são integrações futuras. A autenticação multiusuário está disponível na área Minha fazenda.

## Conferir o cenário

No estado inicial, abra Cargas e pesagem e confirme 24.000 kg na CG-002. A produção confirmada passa de 470 para 870 sacas de 60 kg. A regra de margem inclui frete, combustível, mão de obra, oficina e demais custos demonstrativos.

## Fotografias e componentes

Os autores, fontes e licenças das fotos estão em [Créditos fotográficos](dist/photos/creditos.html). As imagens representam categorias de equipamento. Consulte também as licenças dos componentes de terceiros antes de redistribuir.

## Área autenticada

Abra `/fazenda.html` para criar uma conta ou entrar na sua fazenda. A aplicação usa Supabase Auth e o banco do projeto Devopsagro. Proprietários cadastram máquinas, gerenciam integrantes e definem limites por mês e centro de custo. Integrantes consultam a frota das fazendas às quais estão vinculados. As políticas no banco controlam essas permissões.

A configuração pública está em `src/project.json`. A migração aplicada está em `supabase/migrations/`. Para hospedar em outro domínio, inclua a URL de retorno de autenticação na configuração do Supabase. A demonstração em `/operacao.html` usa dados locais.

## Auditoria da plataforma

[Arquitetura atual, evolução multiempresa e critérios de aceite por fase](docs/arquitetura.md).
