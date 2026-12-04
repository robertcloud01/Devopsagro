# DevOpsAgro · Auditoria e plano do piloto
Recorte da primeira entrega solicitada em 4 de dezembro de 2026. Base auditada: commit 26874b6. O caderno do fundador descreve a visão do produto; esta auditoria descreve o código executável e os critérios para evoluí-lo.

## 1. Diagnóstico técnico

| Superfície | Implementação encontrada | Fonte e limites |
|---|---|---|
| Central, diretoria e simulador | HTML, JS, modelo de domínio e componentes React | Cenário local. Preço por saca, frete e custo-hora são hipóteses do modelo. |
| Garagem e mapa de treinamento | Galeria React, Framer Motion, CountUp do React Bits e trajetos Canvas animados por GSAP | Fotografias licenciadas por referência; posições e movimento ilustrativos. |
| Minha fazenda | React, Supabase JS e PostgREST | Cadastro e sessão, fazendas, vínculos, máquinas e orçamento mensal operam no projeto conectado. |
| Banco | Uma migração versionada, quatro tabelas, RLS e índices de associação | Consulta ao projeto confirmou quatro tabelas com RLS. O assessor de segurança não retornou alertas na consulta. |
| Distribuição | esbuild, bundles estáticos em dist, npm com lockfile, repositório GitHub e site privado | Build sem API intermediária. Dist contém fontes estáticas e saídas geradas. |
| Qualidade existente | Três testes de domínio com node:test | Cobrem idempotência da pesagem, combustível na margem e capacidade de transporte. Sem cobertura completa de sessão, e-mail, recuperação ou dispositivos rurais. |

## 2. Ativos preservados e dívida técnica

Manter o modelo de carga, a pesagem única, a alocação de combustível, a simulação de gargalo e a garagem. Preservar as URLs de treinamento com fragmento e a entrada autenticada. As fotografias têm autoria e licença em dist/photos/creditos.html. O caderno em PDF e HTML continua acessível.

O estado local agrega pessoas, jornadas, máquinas, vistorias, imagens e despesas no mesmo objeto. Isso não oferece concorrência multiusuário nem auditoria independente. O painel gerencial demonstrativo não aplica o controle de acesso da área autenticada. O modelo real hoje cobre dois perfis e uma unidade por fazenda; grupos empresariais e papéis especializados exigem evolução. A listagem autenticada ainda precisa de paginação para operar com frotas grandes. A remoção de acesso passa pelo banco, mas o conteúdo já carregado no navegador pode permanecer visível até atualizar a consulta. Validar a revogação também na interface durante o piloto.

## 3. Arquitetura e dados

A primeira entrega mantém o front-end estático e delega autorização ao Postgres. Separar institucional, treinamento e área autenticada no roteamento evita mostrar telemetria ilustrativa como informação de campo. A evolução para TypeScript deve começar nos contratos de eventos e respostas das integrações. Realtime será útil para avisar outras sessões de mudanças confirmadas. O banco continua sendo a origem do saldo.

| Entidade existente | Chave e relacionamento | Regra |
|---|---|---|
| agro_farms | UUID, owner_id referencia auth.users | Proprietário cria; proprietário e integrantes vinculados consultam. |
| agro_members | Par farm_id/user_id | Proprietário concede ou revoga vínculo; integrante vê o próprio vínculo. |
| agro_machines | UUID; prefixo único por fazenda | Equipe lê frota vinculada; cadastro cabe ao proprietário. |
| agro_budgets | Fazenda, primeiro dia do mês e centro de custo | Proprietário consulta e altera; limite não negativo. |

Modelo proposto da próxima migração: organizations (id, nome) → agro_farms.organization_id; organization_members (organização, pessoa, papel); concessões opcionais por unidade para trabalhadores que não atuam no grupo inteiro. Manter o proprietário administrativo explícito. Nunca inferir acesso a fazendas-irmãs pela simples existência de uma associação operacional. Reutilizar auth.users como identidade de acesso, separando empregado, prestador e usuário sem login.

### Preparação da fase 2

1. Adicionar organizações e vínculos com unicidade por organização/pessoa. Criar uma organização inicial por fazenda existente e manter registros e IDs. O agrupamento posterior de unidades exige indicação explícita do proprietário.
2. Fazer backfill antes de impor NOT NULL. Conferir contagem de fazendas, orçamentos e máquinas por proprietário. Definir chaves estrangeiras compostas onde um filho referencie duas entidades da mesma empresa.
3. Introduzir os oito papéis com permissões por ação. O proprietário controla vínculo e papel administrativo; administrador coordena cadastro; gerente aprova operações da unidade; supervisor distribui ordens; operador registra execução própria; técnico atualiza oficina; agrônomo revisa vistorias; analista consulta relatórios autorizados. Aprovação dessa matriz pelo piloto precede sua aplicação.
4. Publicar uma versão compatível com os dois esquemas. Testar conta com duas unidades, pessoa com dois empregadores, analista sem acesso a RH e revogação no meio de uma sessão. Só então promover os novos controles e desfazer compatibilidade temporária.

## 4. Migração do LocalStorage

As chaves devopsagro-demo-3 e devopsagro-owner-turn-budget-v1 pertencem ao treinamento. A sessão mantida pelo SDK de autenticação tem finalidade diferente e fica fora de exportações operacionais.

Nenhuma importação automática de dados ilustrativos. Para um piloto com apontamentos reais existentes: exportar arquivo local, selecionar a fazenda autenticada, revisar prévia com unidade e período, identificar pessoa e máquina e aprovar os registros válidos. Um teto por turno não vira teto mensal sem decisão do proprietário. Preservar o original e o resultado de cada linha.

No servidor, chave de idempotência por fazenda/origem/registro; inserção do evento e efeito no estoque ou na carga na mesma transação. Um reenvio idêntico recupera o resultado anterior; divergência de conteúdo abre revisão. Conferir soma em kg, sacas configuradas por produto, custo do combustível e cobertura financeira. Equipe deve conseguir repetir o mesmo lote sem duplicar produção.

## 5. Segurança e confiabilidade

A configuração pública do navegador identifica o projeto. Permissões e RLS no banco restringem o acesso. Manter chaves administrativas em ambiente servidor, fora de bundles e logs. Testar proprietário, integrante, usuário externo, anônimo e revogação. No Storage futuro, usar buckets privados, caminhos por organização/unidade e política também no download. Validar MIME, tamanho e origem dos arquivos.

Antes de entrada em campo: provar recuperação de acesso, confirmar entrega de e-mail, limites de requisições, proteção do login, trilha de alteração, procedimento de desligamento e recuperação de backup em homologação. Medir RPO/RTO e documentar resultado antes de comercializar garantias. Localização de pessoas exige finalidade, permissão do aparelho, visibilidade por papel e retenção definida. Registro experimental de jornada precisa de validação trabalhista antes de uso como ponto oficial.

## 6. Integrações e custo que precisa de orçamento

| Integração proposta | Dependência e unidade de custo | Validação para habilitar |
|---|---|---|
| Fabricante/GPS/MQTT | Contrato, autorização de leitura e amostra. Mensagens, retenção, tráfego e suporte por ativo. | Associar dispositivo a fazenda; rejeitar repetição e separar instante medido de recebido. |
| STAC Sentinel-2 e Landsat | Catálogo oficial, conexão e credenciais conforme o serviço escolhido. Custo de processamento, mosaicos e egress. | Buscar por polígono e intervalo; guardar identificação da cena, nuvens e aquisição. |
| Drones/WebODM | Imagens da missão, sensor, calibração, host e capacidade de CPU/RAM/disco. | Validar bandas, projetar no sistema de referência correto, registrar versão e falha/retry. NDVI exige vermelho e infravermelho próximo. |
| Supabase | Plano, espaço de banco/objetos, usuários ativos, transferência, Realtime, funções e backups. | Medir por fazenda e configurar alertas de orçamento. |
| Pessoas/ponto e comunicação | Fornecedor de ponto quando aplicável, SMTP e aparelho do colaborador. | Confirmar recepção e recuperação de conta, consentimento pertinente e reconciliação de marcações. |
| Assistente | Modelo, região, consulta autorizada e orçamento por solicitação. | Responder com dados e período da fazenda autorizada; abster-se quando faltarem observações. |

Estimativa de capacidade: dispositivos × medições/dia × dias de retenção para eventos; missões × fotos/voo × tamanho médio para armazenamento bruto. Acrescentar derivados, backups e saída para visualização. Não há cotação de fornecedor ou medição do piloto que sustente um custo mensal único.

## 7. Entregas e critérios de avanço

| Fase | Entrega e arquivos previstos | Evidência necessária |
|---|---|---|
| 1 · Auditoria e apresentação | Este documento, home, estilos, componentes de animação e testes de navegação | Entrar na fazenda, abrir demonstração, recuperar link antigo e operar com movimento reduzido. |
| 2 · Organização e perfis | supabase/migrations, supabase/tests e área autenticada | Testes cruzados de oito papéis, duas empresas e múltiplas unidades, com migração e reversão ensaiadas. |
| 3 · Operação real | Tabelas de ordens, abastecimento, cargas, pesagens e apropriação por talhão | Repetir e conciliar uma viagem real; totais conferidos pelo cliente. |
| 4 · Mobile | Manifesto, serviço offline, fila IndexedDB e telas do colaborador | Registrar sem rede, reabrir, sincronizar e confirmar evento único; validação trabalhista específica. |
| 5 · Telemetria e automação | Ingestão autenticada, outbox, consumidores e alertas | Evento real de aparelho autorizado gera uma ocorrência sem duplicar em retry. |
| 6 · Geografia | PostGIS, versões de limites, importação GeoJSON e MapLibre | Calcular hectares de um limite aprovado e preservar safra anterior após edição. |
| 7 · Satélites | Cliente de catálogo, armazenamento de cenas e processamento agendado | Comparar cenas de datas reais com máscara, bandas, resolução e versão. |
| 8 · Drones | Missões, upload, fila e worker WebODM/GDAL/Rasterio | Missão autorizada com artefato rastreável ou falha explicada. RGB sozinho não produz NDVI. |
| 9 · Sensores | Dispositivos, calibração, leituras, unidades e política de limiar | Leitura real fora do limite técnico gera alerta confirmado pelo responsável. |
| 10 · Inteligência | Consultas por perfil, relatórios e respostas com evidência | Perguntas sem suporte retornam insuficiência de dados; medir qualidade com usuários. |

A primeira implantação contínua deve começar em uma propriedade com operador, balança e patrocinador identificados. Nenhuma fase posterior é considerada entregue por ter apenas uma tela.

## Verificação da entrega

O teste transacional em supabase/tests/workspace_access.sql cria três identidades temporárias, verifica visibilidade da frota, privacidade do orçamento, isolamento de terceiro e efeito da revogação. Foi executado no projeto Devopsagro e revertido ao fim. A consulta do assessor de segurança retornou zero alertas naquele momento; isso não substitui um teste do fluxo autenticado no navegador ou restauração de backup.

A página institucional encaminha o visitante para o cadastro real ou para o treinamento explicitamente identificado. O proprietário encontra na área autenticada os pré-requisitos das conexões de campo. O painel de conexões descreve integrações futuras e não solicita segredos. O teste de rotas recompila a home, verifica presença dos recursos locais e preservação de módulo e parâmetros nos links antigos. Execute npm run build antes de node --test test/*.cjs.
