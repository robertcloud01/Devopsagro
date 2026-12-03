'use strict';
const ownerCenters = [
  ['fuel','Combustível','abastecimento'],
  ['service','Oficina','frota'],
  ['labour','Equipe','equipe'],
  ['freight','Frete','cargas'],
  ['other','Produção e insumos','margem']
];
const budgetKey = 'devopsagro-owner-turn-budget-v1';
function ownerBudgets() {
  const raw = localStorage.getItem(budgetKey);
  return raw ? JSON.parse(raw) : {};
}
function ownerLimits(z) {
  let limits;
  try { limits = ownerBudgets(); } catch { return '<p>Não foi possível ler o orçamento salvo neste navegador.</p>'; }
  const rows = ownerCenters.map(([id,name,page]) => {
    const value = limits[id];
    const defined = Number.isFinite(value);
    const remaining = defined ? value-z[id] : null;
    return [esc(name),cash(z[id]),'<input name="'+id+'" aria-label="Limite de '+name+'" type="number" min="0" step="0.01" placeholder="Sem limite" value="'+(defined?value:'')+'">',defined?(remaining<0?'Excedido em ':'Disponível: ')+cash(Math.abs(remaining)):'Sem limite definido','<a href="#'+page+'">Conferir</a>'];
  });
  return '<form id="ownerBudget"><p>Defina o teto de gastos do turno por centro de custo. Um campo vazio remove o limite.</p>'+table(['Centro','Custo atual','Limite (R$)','Saldo','Origem'],rows)+'<button class="btn" type="submit">Salvar orçamento</button></form>';
}
document.addEventListener('submit',event=>{
  if(event.target.id!=='ownerBudget') return;
  event.preventDefault();
  const limits = {};
  for(const [id] of ownerCenters) {
    const input=event.target.elements[id];
    if(input.value!=='') limits[id]=input.valueAsNumber;
  }
  try { localStorage.setItem(budgetKey,JSON.stringify(limits)); } catch { toast('Não foi possível salvar o orçamento.'); return; }
  render(); toast('Orçamento do turno salvo.');
});
function diretoria() {
  const z=Farm.summary(state);
  const open=state.orders.filter(o=>o.status!=='Concluída');
  const active=Farm.people.filter(p=>Farm.openPoint(state,p)).length;
  const maintenance=state.assets.filter(a=>['Em manutenção','Revisão pendente'].includes(a.status)).length;
  const trucks=state.loads.filter(l=>l.status==='Em trânsito');
  return heading('Administração · Fazenda Horizonte','Painel do proprietário','Fechamento gerencial do turno demonstrativo. Valores em reais, calculados a partir da operação.')
    +wrapMetrics([metric('Receita estimada',br(z.rev),fmt(z.sacks,1)+' sacas confirmadas','box'),metric('Custos do turno',br(z.rev-z.margin),'Produção, frete, equipe, oficina e combustível','fuel'),metric('Margem estimada',br(z.margin),z.rev?fmt(100*z.margin/z.rev,1)+'% da receita':'Sem receita confirmada','finance'),metric('Custo por tonelada',z.kg?cash((z.rev-z.margin)/(z.kg/1000)):'—','Sobre o volume confirmado','truck')])
    +pane('Orçamento do turno',ownerLimits(z))
    +pane('Decisões da diretoria',table(['Área','Situação do turno','Detalhar'],[
      ['Equipe',active+' em turno de '+Farm.people.length+' pessoas','<a href="#equipe">Ver jornadas e operadores</a>'],
      ['Patrimônio',maintenance+' de '+state.assets.length+' ativos em manutenção ou com revisão pendente','<a href="#frota">Ver garagem</a>'],
      ['Logística',trucks.length+' cargas em trânsito · '+fmt(trucks.reduce((sum,l)=>sum+l.kg,0)/1000,1)+' t estimadas','<a href="#cargas">Conferir entregas</a>'],
      ['Gestão',open.length+' ordens abertas','<a href="#ordens">Ver responsáveis e prazos</a>']
    ]))
    +pane('Análise financeira','<p>Confira a composição de custos e compare cenários de preço da saca, combustível e frete.</p><a href="#margem">Abrir análise de margem</a>');
}
