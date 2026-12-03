import React, {useMemo,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {AnimatePresence,MotionConfig,motion,useReducedMotion} from 'framer-motion';
import {gsap} from 'gsap';
import CountUp from './CountUp';

const files={Colheitadeira:'combine',Trator:'tractor',Adubadora:'spreader',Caminhão:'truck'};
const number=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1});
const normalize=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const types=Object.keys(files);
const warning=a=>/manutenção|Revisão/.test(a.status)||Boolean(a.afterTrip);
function Counter({to}){
 const reduced=useReducedMotion();
 return reduced?<span>{number.format(to)}</span>:<CountUp from={to>10?Math.round(to*.9):0} to={to} duration={.65} separator="." trigger="view"/>;
}
function Garage({farm,state}){
 const [query,setQuery]=useState(''),[kind,setKind]=useState('Todas'),[status,setStatus]=useState('Todos'),[sort,setSort]=useState('Prefixo'),[view,setView]=useState('cards');
 const filtered=useMemo(()=>{
  const items=state.assets.filter(a=> (kind==='Todas'||a.type===kind)&&(status==='Todos'||a.status===status)&&(normalize([a.id,a.name,a.type,farm.who(state,a.id)].join(' ')).includes(normalize(query.trim()))));
  return items.sort((a,b)=>sort==='Horímetro'?b.hours-a.hours:a.id.localeCompare(b.id,'pt-BR',{numeric:true}));
 },[state,farm,query,kind,status,sort]);
 const statuses=[...new Set(state.assets.map(a=>a.status))].sort(), open=state.assets.filter(warning).length;
 const assetCard=a=>{
  const person=farm.who(state,a.id),itemFuel=state.fuel.filter(x=>x.asset===a.id).reduce((n,x)=>n+x.litres,0);
  return <motion.article layout="position" className="fleetCard" key={a.id} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:.18}}>
   <div className="fleetPhoto"><img loading="lazy" decoding="async" src={'photos/'+({C02:'combine-sul',CM2:'truck-sul'}[a.id] || files[a.type])+'.jpg'} alt={'Fotografia de referência da categoria '+a.type}/><span className={'fleetState'+(warning(a)?' warn':'')}>{a.status}</span></div>
   <div className="fleetContent"><div className="assetLabel">{a.type}</div><h2>{a.id} <span>/</span> {a.name}</h2><p>{farm.field(a.field)?.name} · {person}</p>
    <div className="fleetFacts"><div><small>Horímetro</small><strong>{number.format(a.hours)} h</strong></div><div><small>Abastecido no turno</small><strong>{number.format(itemFuel)} L</strong></div></div>
    <div className="fleetActions"><button className="btn" data-act="asset" data-val={a.id}>Ficha do ativo</button><button className="secondary" data-act="inspect" data-val={a.id}>Inspecionar</button></div>
   </div></motion.article>;
 };
 return <MotionConfig reducedMotion="user"><section className="fleetBanner">
  <div><span className="fleetOverline">OFICINA E PATRIMÔNIO</span><h1>Garagem da fazenda</h1><p>Operadores, horas de uso e manutenção em um só lugar.</p><button className="lime" data-act="newAsset" data-val="">+ Cadastrar máquina</button></div>
  <div className="fleetStats"><div><b><Counter to={state.assets.length}/></b><span>ativos</span></div><div><b><Counter to={open}/></b><span>em atenção</span></div><div><b><Counter to={state.inspections.length}/></b><span>inspeções</span></div></div>
 </section>
 <div className="fleetToolbar"><label>Buscar ativo<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Prefixo, nome ou operador"/></label><label>Categoria<select value={kind} onChange={e=>setKind(e.target.value)}>{['Todas',...types].map(x=><option key={x}>{x}</option>)}</select></label><label>Situação<select value={status} onChange={e=>setStatus(e.target.value)}>{['Todos',...statuses].map(x=><option key={x}>{x}</option>)}</select></label><label>Ordenar por<select value={sort} onChange={e=>setSort(e.target.value)}><option>Prefixo</option><option>Horímetro</option></select></label></div>
 <div className="fleetView"><h2>Equipamentos <span>{filtered.length}</span></h2><div role="group" aria-label="Formato da garagem"><button aria-pressed={view==='cards'} onClick={()=>setView('cards')}>Galeria</button><button aria-pressed={view==='list'} onClick={()=>setView('list')}>Lista</button></div></div>
 {filtered.length===0?<div className="empty panel">Nenhum ativo corresponde à busca. <button className="textbtn" onClick={()=>{setQuery('');setKind('Todas');setStatus('Todos')}}>Limpar filtros</button></div>:view==='cards'?<div className="fleetGrid"><AnimatePresence initial={false}>{filtered.map(assetCard)}</AnimatePresence></div>:<section className="panel tbl"><table><thead><tr>{['Ativo','Categoria','Operador','Leitura','Situação','Ficha'].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{filtered.map(a=><tr key={a.id}><td>{a.id} · {a.name}</td><td>{a.type}</td><td>{farm.who(state,a.id)}</td><td>{number.format(a.hours)} h</td><td>{a.status}</td><td><button className="ghost" data-act="asset" data-val={a.id}>Abrir</button></td></tr>)}</tbody></table></section>}
 <div className="fleetCredits"><span>Fotografias de referência por categoria.</span><a href="photos/creditos.html" target="_blank" rel="noopener">Créditos das imagens ↗</a></div>
 </MotionConfig>;
}
const animationRoots=[];
let releaseScenes=()=>{};
function unmount(){releaseScenes();releaseScenes=()=>{};for(const root of animationRoots.splice(0))root.unmount();}
function mount(el,component){if(!el)return;const root=createRoot(el);animationRoots.push(root);root.render(component);}

function drawMap(map,state,reduced){
 const canvas=document.createElement('canvas');canvas.className='routeCanvas';canvas.setAttribute('aria-hidden','true');map.prepend(canvas);
 const ctx=canvas.getContext('2d');if(!ctx)return ()=>canvas.remove();
 const loads=state.loads.filter(l=>l.status==='Em trânsito');
 const paths=[[[.293,.332],[.38,.378],[.48,.435],[.59,.492],[.72,.56],[.83,.617]],[[.35,.368],[.444,.412],[.58,.482],[.68,.533],[.78,.585]]];
 const progress={phase:0};let width=1,height=1,paused=reduced;
 const button=document.createElement('button');button.type='button';button.className='routeControl';
 function draw(){
  ctx.clearRect(0,0,width,height);
  loads.forEach((load,index)=>{
   const path=paths[index%paths.length],color=index%2?'#ffdd8a':'#daff9d';
   ctx.strokeStyle=color;ctx.lineWidth=2;ctx.setLineDash([5,5]);ctx.beginPath();
   path.forEach(([x,y],i)=>i?ctx.lineTo(x*width,y*height):ctx.moveTo(x*width,y*height));ctx.stroke();ctx.setLineDash([]);
   const phase=((progress.phase+index*.29)%1)*(path.length-1),i=Math.floor(phase),start=path[i],next=path[Math.min(i+1,path.length-1)],t=phase-i,x=(start[0]+(next[0]-start[0])*t)*width,y=(start[1]+(next[1]-start[1])*t)*height;
   ctx.fillStyle='#193b25';ctx.strokeStyle=color;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,6,0,2*Math.PI);ctx.fill();ctx.stroke();
   ctx.font='bold 11px system-ui';const label=load.asset,w=ctx.measureText(label).width+8;ctx.fillStyle='#193b25';ctx.fillRect(x+8,y-10,w,17);ctx.fillStyle='white';ctx.fillText(label,x+12,y+2);
  });
 }
 function resize(){const rect=map.getBoundingClientRect();width=rect.width;height=rect.height;const dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);draw()}
 resize();const observer=new ResizeObserver(resize);observer.observe(map);
 const tween=loads.length?gsap.to(progress,{phase:1,duration:13,repeat:-1,ease:'none',onUpdate:draw,paused}):null;
 const label=()=>{button.textContent=paused?'Reproduzir rota':'Pausar rota';button.setAttribute('aria-pressed',String(!paused))};
 if(tween){label();button.onclick=()=>{paused=!paused;tween.paused(paused);label()};map.append(button)}
 return ()=>{observer.disconnect();tween?.kill();button.remove();canvas.remove()};
}
function renderPage({farm,state,page}){
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches,cleanup=[];
 if(page==='frota')mount(document.getElementById('garage-root'),<Garage farm={farm} state={state}/>);
 if(page==='central'){
  const total=document.querySelector('.commandResult strong');
  if(total)mount(total,<><span>R$ </span><Counter to={Math.round(farm.summary(state).margin)}/></>);
 }
 for(const map of document.querySelectorAll('#main .map'))cleanup.push(drawMap(map,state,reduced));
 if(!reduced){const context=gsap.context(()=>{
  gsap.from('#main > .heading,#main > .command',{y:8,opacity:.8,duration:.34,clearProps:'transform,opacity'});
  if(page==='central')gsap.from('.metrics .metric',{y:8,opacity:.7,stagger:.045,duration:.28,clearProps:'transform,opacity'});
 });cleanup.push(()=>context.revert())}
 releaseScenes=()=>cleanup.reverse().forEach(f=>f());
}
window.DevOpsExperience={unmount,renderPage};
