'use strict';
const Farm = (() => {
 const fields = [{id:'T01',name:'Talhão Norte',area:126,x:25,y:23},{id:'T02',name:'Talhão Central',area:94,x:54,y:54},{id:'T03',name:'Talhão Sul',area:108,x:79,y:78}];
 const assets=[['C01','Colheitadeira','Norte','Ana Lima','T01','Operando',1240],['C02','Colheitadeira','Sul','Caio Reis','T03','Operando',980],['A01','Adubadora','Leste','Bia Costa','T02','Disponível',735],['TR1','Trator','Horizonte','Luiz Alves','T02','Revisão pendente',1852],['CM1','Caminhão','Rota 01','Rui Melo','T01','Em trânsito',2460],['CM2','Caminhão','Rota 02','Eva Dias','T03','Disponível',1661]].map(([id,type,name,person,field,status,hours])=>({id,type,name,person,field,status,hours}));
 const people=assets.map(a=>a.person);
 const seed=()=>upgrade({v:1,assets:structuredClone(assets),points:people.map((p,i)=>({person:p,start:360+i*4,end:i===2?485:null})),assign:assets.map(a=>({person:a.person,asset:a.id,start:400,end:a.person===people[2]?480:null})),fuel:[{asset:'C01',field:'T01',person:'Ana Lima',kind:'Diesel',litres:120,price:6.05},{asset:'TR1',field:'T02',person:'Luiz Alves',kind:'Diesel',litres:90,price:6.05}],loads:[{id:'CG-001',asset:'CM2',field:'T03',kg:28200,status:'Entregue',person:'Eva Dias',estimate:28000,dispatchedAt:420,weighedAt:475},{id:'CG-002',asset:'CM1',field:'T01',kg:24000,status:'Em trânsito',person:'Rui Melo',estimate:24000,dispatchedAt:510}],visits:[{field:'T02',person:'Bia Costa',observation:'Manchas em folhas na borda oeste. Revisita solicitada.',status:'Em avaliação',photo:''}],service:[],events:[],clock:540});
 const hh=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
 const fromTime=s=>{let [h,m]=s.split(':').map(Number);if(!(h>=0&&h<24&&m>=0&&m<60))throw Error('Informe uma hora válida.');return h*60+m};
 const check=(value,msg)=>{if(!value)throw Error(msg)};
 const own=(a,id)=>a.assets.find(x=>x.id===id);
 const field=(id)=>fields.find(x=>x.id===id);
 const openPoint=(s,p)=>s.points.find(x=>x.person===p&&x.end===null);
 const quantity=(v,msg)=>{const n=Number(v);check(Number.isFinite(n)&&n>0,msg);return n};
 const minutes=(s,p)=>s.points.filter(x=>x.person===p).reduce((n,x)=>n+(x.end??s.clock)-x.start,0);
 const who=(s,id)=>s.assign.find(x=>x.asset===id&&x.end===null)?.person||'Sem operador';
 const fuelCost=s=>s.fuel.reduce((n,x)=>n+x.litres*x.price,0);
 function summary(s){const delivered=s.loads.filter(x=>x.status==='Entregue'),kg=delivered.reduce((n,x)=>n+x.kg,0),sacks=kg/60,rev=sacks*112,freight=kg/1000*46,labour=s.points.reduce((n,x)=>n+((x.end??s.clock)-x.start)/60*26,0),fuel=fuelCost(s),other=kg/1000*1100,service=s.service.reduce((n,x)=>n+x.cost,0);return {kg,sacks,rev,freight,labour,fuel,other,service,margin:rev-freight-labour-fuel-other-service}}
 function simulate({harvest,trucks,cycle,load,hours,buffer}){let transport=trucks*load/cycle, output=Math.min(harvest*hours,transport*hours+buffer),waiting=Math.max(0,hours-output/harvest);return {transport,output,waiting,full:harvest>transport?buffer/(harvest-transport):null,delivered:Math.min(harvest,transport)*hours}}
 function upgrade(s) {
   s.orders ??= [];
   s.inspections ??= [];
   s.meterLog ??= [];
   s.fieldLog ??= [];
   for (const l of s.loads) {
     l.destination ??= 'Armazém Horizonte';
     if (l.status === 'Em trânsito') l.estimate ??= l.kg;
   }
   return s;
 }
 function signals(s) {
   const list=[];
   for (const a of s.assets) if(a.status==='Revisão pendente'||a.status==='Em manutenção') {
     list.push({key:'asset:'+a.id, title:(a.status==='Revisão pendente'?'Revisar ':'Acompanhar manutenção de ')+a.id, detail:a.type+' · '+field(a.field).name+' · '+a.hours+' h', person:who(s,a.id)==='Sem operador'?(a.person||people[0]):who(s,a.id), priority:a.status==='Em manutenção'?'Urgente':'Alta', action:'service', target:a.id});
   }
   for(const l of s.loads) if(l.status==='Em trânsito') {
     list.push({key:'load:'+l.id,title:'Confirmar entrega '+l.id,detail:l.asset+' · '+(l.kg/1000).toLocaleString('pt-BR')+' t estimadas · '+l.destination,person:l.person,priority:'Normal',action:'weigh',target:l.id});
   }
   for(const [i,v] of s.visits.entries()) if(v.status==='Em avaliação') {
     list.push({key:'visit:'+i,title:'Revisar vistoria de '+v.field,detail:v.observation,person:v.person,priority:'Normal',action:'review',target:String(i)});
   }
   return list.map(item=>({...item,order:s.orders.find(o=>o.source===item.key&&o.status!=='Concluída')}));
 }
 function orderState(s,o){return o.status!=='Concluída'&&o.due<s.clock?'Prazo vencido':o.status}
 function order(s,v){
   const linked=signals(s).find(x=>x.key===v.source),title=String(v.title||'').trim();
   check(title.length>=3&&title.length<=100,'Descreva a tarefa em até 100 caracteres.');
   check(people.includes(v.person),'Responsável inválido.');
   check(['Urgente','Alta','Normal'].includes(v.priority),'Prioridade inválida.');
   check(!v.source||linked,'A pendência já foi resolvida. Atualize a central.');
   check(!linked?.order,'Esta pendência já possui ordem aberta.');
   const due=fromTime(v.due);check(due>=s.clock,'O prazo deve ser igual ou posterior ao relógio do turno.');
   const o={id:'OS-'+String(s.orders.length+1).padStart(3,'0'),source:v.source||'',title,person:v.person,priority:v.priority,due,status:'Aberta',created:s.clock,history:[{time:s.clock,status:'Aberta',person:v.person}]};
   s.orders.push(o);return 'Ordem criada · '+o.id;
 }
 function updateOrder(s,v){
   const o=s.orders.find(x=>x.id===v.id);check(o&&o.status!=='Concluída','A ordem já foi concluída ou não existe.');
   check(people.includes(v.person),'Responsável inválido.');
   const allowed=o.status==='Aberta'?['Aberta','Em execução','Concluída']:['Em execução','Concluída'];
   check(allowed.includes(v.status),'Transição inválida.');
   check(v.person!==o.person||v.status!==o.status,'Altere a pessoa ou o estado da ordem.');
   o.person=v.person;o.status=v.status;o.history.push({time:s.clock,status:o.status,person:o.person});
   return 'Ordem atualizada · '+o.id;
 }
 const classes=['Colheitadeira','Trator','Adubadora','Caminhão'];
 function addAsset(s,v){
   const id=String(v.id||'').trim().toUpperCase(),name=String(v.name||'').trim(),hours=Number(v.hours);
   check(/^[A-Z0-9][A-Z0-9-]{1,11}$/.test(id),'Use 2 a 12 letras, números ou hífens no prefixo.');
   check(!own(s,id),'Este prefixo já está em uso.');
   check(classes.includes(v.kind)&&field(v.field),'Confira a categoria e o talhão.');
   check(name&&name.length<=48,'Informe um nome de até 48 caracteres.');
   check(Number.isFinite(hours)&&hours>=0&&hours<=999999,'Horímetro inválido.');
   s.assets.push({id,name,type:v.kind,field:v.field,hours,status:'Disponível',person:''});
   return 'Ativo cadastrado · '+id;
 }
 function inspect(s,v){
   const a=own(s,v.asset),note=String(v.note||'').trim(),checks=['engine','tyres','safety'];
   check(a&&people.includes(v.person),'Selecione ativo e responsável.');
   check(checks.every(k=>['Conforme','Atenção','Falha crítica'].includes(v[k])),'Preencha os três itens do checklist.');
   check(note.length<=500,'Use até 500 caracteres na observação.');
   const critical=checks.some(k=>v[k]==='Falha crítica'),attention=checks.some(k=>v[k]==='Atenção');
   check(!(critical||attention)||note,'Descreva a anomalia no campo de observações.');
   s.inspections.push({asset:a.id,person:v.person,time:s.clock,engine:v.engine,tyres:v.tyres,safety:v.safety,note});
   if(critical||attention){
     const moving=s.loads.some(l=>l.asset===a.id&&l.status==='Em trânsito');
     if(moving) a.afterTrip=critical?'Em manutenção':'Revisão pendente';
     else if(a.status!=='Em manutenção') a.status=critical?'Em manutenção':'Revisão pendente';
   }
   return 'Inspeção registrada · '+a.id;
 }
 function updateMeter(s,v){
   const a=own(s,v.asset),reading=Number(v.hours);check(a&&Number.isFinite(reading)&&reading>a.hours&&reading<=999999,'A leitura deve superar o horímetro atual.');
   s.meterLog.push({asset:a.id,time:s.clock,previous:a.hours,hours:reading});a.hours=reading;return 'Horímetro atualizado · '+a.id;
 }
 function operate(s,v){
   const a=own(s,v.asset);check(a&&a.type!=='Caminhão','Caminhões são despachados pelo módulo de cargas.');
   if(v.mode==='Concluir'){
     check(a.status==='Operando','O equipamento precisa estar em operação.');
     a.status='Disponível';
   }else{
     check(v.mode==='Iniciar'&&a.status==='Disponível','O equipamento precisa estar disponível.');
     check(field(v.field),'Talhão inválido.');
     const operator=who(s,a.id);check(operator!=='Sem operador'&&openPoint(s,operator),'Vincule um operador em turno antes de iniciar.');
     a.status='Operando';a.field=v.field;
   }
   s.fieldLog.push({asset:a.id,field:a.field,person:who(s,a.id),time:s.clock,status:a.status});
   return (v.mode==='Concluir'?'Operação encerrada · ':'Operação iniciada · ')+a.id;
 }
 function apply(s,type,v){let a=own(s,v.asset),msg;
 if(type==='newAsset')msg=addAsset(s,v);
 else if(type==='inspect')msg=inspect(s,v);
 else if(type==='meter')msg=updateMeter(s,v);
 else if(type==='operate')msg=operate(s,v);
 else if(type==='order'){msg=order(s,v)}
 else if(type==='updateOrder'){msg=updateOrder(s,v)}
 else if(type==='point'){check(people.includes(v.person),'Pessoa inválida.');let t=fromTime(v.time);check(t>=s.clock,'Use um horário igual ou posterior ao relógio da operação.');let op=openPoint(s,v.person);if(op){op.end=t;for(const x of s.assign)if(x.person===v.person&&x.end===null){x.end=t;const assigned=own(s,x.asset);if(assigned?.status==='Operando'){assigned.status='Disponível';s.fieldLog.push({asset:assigned.id,field:assigned.field,person:v.person,time:t,status:'Disponível'})}}msg='Saída registrada'}else{s.points.push({person:v.person,start:t,end:null});msg='Entrada registrada'}s.clock=t;msg+=' · '+v.person}
 else if(type==='assign'){check(a&&openPoint(s,v.person),'Selecione uma pessoa com ponto aberto.');check(a.status!=='Em manutenção','Equipamento em manutenção.');let t=fromTime(v.time);check(t>=s.clock,'O horário antecede o relógio da operação.');for(const x of s.assign)if((x.asset===a.id||x.person===v.person)&&x.end===null)x.end=t;s.assign.push({asset:a.id,person:v.person,start:t,end:null});s.clock=t;msg='Operador vinculado · '+a.id}
 else if(type==='fuel'){check(a&&field(v.field)&&people.includes(v.person),'Confira equipamento, talhão e responsável.');s.fuel.push({asset:a.id,field:v.field,person:v.person,kind:v.kind,litres:quantity(v.litres,'Informe os litros.'),price:quantity(v.price,'Informe o preço.')});msg='Abastecimento registrado · '+a.id}
 else if(type==='service'){check(a&&v.note.trim(),'Descreva o serviço.');let cost=Number(v.cost);check(Number.isFinite(cost)&&cost>=0,'Custo inválido.');check(!s.loads.some(l=>l.asset===a.id&&l.status==='Em trânsito'),'Conclua a entrega do caminhão antes de alterar a situação na oficina.');a.status=v.status;s.service.push({asset:a.id,status:v.status,note:v.note.trim(),cost});msg='Oficina atualizada · '+a.id}
 else if(type==='load'){check(a?.type==='Caminhão'&&field(v.field),'Selecione caminhão e origem.');check(!s.loads.some(x=>x.asset===a.id&&x.status==='Em trânsito'),'Caminhão já está em trânsito.');check(a.status!=='Em manutenção','Caminhão em manutenção.');let driver=who(s,a.id);check(driver!=='Sem operador','Vincule um motorista antes de despachar.');s.loads.push({id:'CG-'+String(s.loads.length+1).padStart(3,'0'),asset:a.id,field:v.field,kg:quantity(v.kg,'Peso inválido.'),status:'Em trânsito',person:driver,estimate:Number(v.kg),dispatchedAt:s.clock,destination:'Armazém Horizonte'});a.status='Em trânsito';msg='Carga despachada · '+a.id}
 else if(type==='weigh'){let l=s.loads.find(x=>x.id===v.id);check(l?.status==='Em trânsito','Somente cargas em trânsito podem ser pesadas.');l.kg=quantity(v.kg,'Peso líquido inválido.');l.weighedAt=s.clock;l.status='Entregue';const truck=own(s,l.asset);truck.status=truck.afterTrip||'Disponível';delete truck.afterTrip;msg='Pesagem confirmada · '+l.id}
 else if(type==='visit'){check(field(v.field)&&v.observation.trim()&&people.includes(v.person),'Informe a ocorrência e o local.');s.visits.push({field:v.field,person:v.person,observation:v.observation.trim(),status:'Em avaliação',photo:v.photo||''});msg='Vistoria registrada · '+v.field}
 else if(type==='review'){check(s.visits[v.id]?.status==='Em avaliação'&&v.note.trim(),'Informe o parecer.');s.visits[v.id].status='Revisada';s.visits[v.id].note=v.note.trim();msg='Parecer registrado'}
 else throw Error('Operação desconhecida.');
 s.events.unshift({msg,time:hh(s.clock)});return msg}
 return {fields,people,classes,seed,upgrade,signals,orderState,hh,who,summary,simulate,openPoint,minutes,field,apply}
})();
if(typeof module!=='undefined')module.exports=Farm;
