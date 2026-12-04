import React,{useEffect,useRef,useState} from 'react';
import {AnimatePresence,motion,MotionConfig,useReducedMotion} from 'framer-motion';
import {gsap} from 'gsap';
import CountUp from './CountUp';

const stories=[
 {section:'Gestão da safra',headline:'A fazenda inteira.',accent:'Em uma só visão.',body:'Conecte máquinas, pessoas e cargas para acompanhar o resultado de cada talhão.',image:'combine-sul',alt:'Colheitadeira verde trabalhando em uma lavoura de cereais',cta:'Explorar a demonstração',route:'central'},
 {section:'Frota e oficina',headline:'Cada máquina.',accent:'Cada hora de uso.',body:'Veja quem operou o equipamento, quais inspeções foram feitas e quando a oficina precisa agir.',image:'tractor',alt:'Trator e implemento trabalhando no preparo do solo',cta:'Conhecer a garagem',route:'frota'},
 {section:'Logística agrícola',headline:'Da lavoura',accent:'até a balança.',body:'Siga a carga do talhão ao armazém e compare o peso estimado com a quantidade entregue.',image:'truck-sul',alt:'Caminhão graneleiro em uma unidade armazenadora',cta:'Acompanhar as cargas',route:'cargas'}
];
const modules=[
 {group:'Operação',title:'Máquinas e pessoas',note:'Inspeções, manutenção e operadores por equipamento.',img:'tractor',alt:'Trator com implemento agrícola',links:[['Garagem','frota'],['Equipe e ponto','equipe'],['Ordens de trabalho','ordens']]},
 {group:'Campo',title:'Lavoura e colheita',note:'Histórico por talhão, vistorias e janela de operação.',img:'spreader',alt:'Distribuidor de fertilizante no campo',links:[['Mapa e clima','mapa'],['Vistorias','vistorias'],['Simulador','simulador']]},
 {group:'Gestão',title:'Cargas e resultado',note:'Peso entregue, consumo de combustível e margem.',img:'truck',alt:'Vista de cima de caminhões graneleiros',links:[['Cargas e pesagem','cargas'],['Abastecimentos','abastecimento'],['Margem','margem']]}
];
const appLink=key=>'operacao.html#'+key;
function Icon({type='arrow',size=19}){
 const d={arrow:'M4 12h15m-6-6 6 6-6 6',right:'m9 5 7 7-7 7',left:'m15 5-7 7 7 7',leaf:'M20 3C8 2 3 7 5 14s14 10 15-11z M4 21l11-13',door:'M4 3h11v5m0 8v5H4 M9 12h12m-4-4 4 4-4 4',menu:'M3 6h18 M3 12h18 M3 18h18',close:'m5 5 14 14 M19 5 5 19',book:'M3 4h7l2 2 2-2h7v15h-7l-2 2-2-2H3z M12 6v13',pause:'M8 5v14m8-14v14',play:'m7 4 13 8-13 8z',pin:'M12 22S4 13 4 9a8 8 0 1 1 16 0c0 4-8 13-8 13z M12 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6'};
 return <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={d[type]}/></svg>
}
function Logo(){return <a className="wordmark" href="index.html" aria-label="DevOpsAgro, página inicial"><svg viewBox="0 0 38 38" width="36" height="36" aria-hidden="true"><path fill="currentColor" d="m1 24 14-20h7L6 28zm8 7L28 4h7L14 34zm10 3L34 13l3 6-11 15z"/></svg><span>DevOps<b>Agro</b></span></a>}
function Header(){
 const [open,setOpen]=useState(false);
 useEffect(()=>{if(!open)return;const key=e=>{if(e.key==='Escape'){setOpen(false);document.getElementById('menuBtn')?.focus()}};document.addEventListener('keydown',key);return()=>document.removeEventListener('keydown',key)},[open]);
 return <header className="mast"><div className="mastInner"><Logo/><button type="button" id="menuBtn" className="mobileMenu" aria-controls="homeNav" aria-expanded={open} aria-label={open?'Fechar menu':'Abrir menu'} onClick={()=>setOpen(!open)}><Icon type={open?'close':'menu'}/></button><nav id="homeNav" className={open?'isOpen':''} aria-label="Navegação principal" onClick={()=>setOpen(false)}><a href="#solucoes">Soluções</a><a href="#demonstracao">Demonstração</a><a href="#caderno">Caderno do projeto</a></nav><a href="fazenda.html" className="account"><Icon type="door" size={17}/> Minha fazenda</a></div></header>
}
function Hero(){
 const [index,setIndex]=useState(0),[changed,setChanged]=useState(false),story=stories[index],reduce=useReducedMotion();
 const go=direction=>{setChanged(true);setIndex(i=>(i+direction+stories.length)%stories.length)};
 return <section className="hero" aria-label="Destaques da plataforma" aria-roledescription="carrossel" onKeyDown={e=>{if(e.target.closest('.carouselTools')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();go(e.key==='ArrowLeft'?-1:1)}}}>
 <div className="heroScene" key={story.image}><motion.img initial={changed&&!reduce?{scale:1.045,opacity:.64}:false} animate={{scale:1,opacity:1}} transition={{duration:reduce?0:.48,ease:'easeOut'}} className="heroImage" src={'photos/'+story.image+'.jpg'} fetchPriority="high" alt={story.alt}/></div>
 <div className="heroInk"></div><div className="heroWrap"><div className="heroCopy" aria-live="polite" aria-atomic="true"><motion.div key={index} initial={changed&&!reduce?{opacity:.35,y:9}:false} animate={{opacity:1,y:0}} transition={{duration:reduce?0:.25}}><span className="kicker light"><i/>{story.section}</span><h1>{story.headline}<br/><em>{story.accent}</em></h1><p>{story.body}</p><a className="button lime" href={appLink(story.route)}>{story.cta}<Icon/></a></motion.div></div>
 <div className="carouselTools"><div className="slideCount" aria-label={'Destaque '+(index+1)+' de '+stories.length}><b>{String(index+1).padStart(2,'0')}</b><span>/ 03</span></div><div className="track" aria-hidden="true">{stories.map((s,i)=><i key={s.route} className={i===index?'on':''}/>)}</div><div className="arrows"><button aria-label="Destaque anterior" onClick={()=>go(-1)}><Icon type="left" size={17}/></button><button aria-label="Próximo destaque" onClick={()=>go(1)}><Icon type="right" size={17}/></button></div></div></div></section>;
}
function Solutions(){
 const [group,setGroup]=useState('Todas'),items=modules.filter(m=>group==='Todas'||m.group===group);
 return <section className="wrap section" id="solucoes"><div className="sectionHead"><div><span className="kicker"><i/>Soluções</span><h2>Gestão em cada frente.</h2></div><div className="segments" role="group" aria-label="Filtrar soluções">{['Todas','Operação','Campo','Gestão'].map(g=><button aria-pressed={g===group} key={g} onClick={()=>setGroup(g)}>{g}</button>)}</div></div>
 <div className="moduleGrid"><AnimatePresence initial={false}>{items.map(mod=><motion.article layout="position" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:.18}} className="module" key={mod.title}><a href={appLink(mod.links[0][1])} aria-label={'Abrir '+mod.title} className="moduleImage"><img src={'photos/'+mod.img+'.jpg'} alt={mod.alt} loading="lazy"/><span>{mod.group}</span></a><div className="moduleBody"><h3>{mod.title}</h3><p>{mod.note}</p><ul>{mod.links.map(([label,key])=><li key={key}><a href={appLink(key)}>{label}<Icon size={16}/></a></li>)}</ul></div></motion.article>)}</AnimatePresence></div></section>
}
function Metric({value,label,suffix}){
 const reduced=useReducedMotion(),[animated,setAnimated]=useState(false);
 useEffect(()=>setAnimated(true),[]);
 return <div className="kpi"><b>{animated&&!reduced?<CountUp from={Math.max(1,value-2)} to={value} duration={.6}/>:value}{suffix&&<small> {suffix}</small>}</b><span>{label}</span></div>
}
const routePoints=[[.19,.29],[.34,.37],[.5,.45],[.64,.52],[.78,.59]];
function routePoint(progress){
 const scaled=Math.min(.999999,progress)*(routePoints.length-1),i=Math.floor(scaled),a=routePoints[i],b=routePoints[i+1],t=scaled-i;
 return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
}
function MapSample(){
 const ref=useRef(null),play=useRef(null),[paused,setPaused]=useState(true),reduced=useReducedMotion();
 useEffect(()=>{const el=ref.current,ctx=el?.getContext('2d');if(!ctx)return;let width,height;
 const position={t:.25};
 const draw=()=>{ctx.clearRect(0,0,width,height);ctx.beginPath();routePoints.forEach(([x,y],i)=>i?ctx.lineTo(x*width,y*height):ctx.moveTo(x*width,y*height));ctx.lineWidth=3;ctx.strokeStyle='#ddff97';ctx.setLineDash([5,4]);ctx.stroke();ctx.setLineDash([]);const [px,py]=routePoint(position.t);ctx.beginPath();ctx.arc(px*width,py*height,7,0,2*Math.PI);ctx.fillStyle='#e2ff9b';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#163f36';ctx.stroke()};
 const resize=()=>{const r=el.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);width=r.width;height=r.height;el.width=width*dpr;el.height=height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);draw()};
 const observer=new ResizeObserver(resize);observer.observe(el);resize();const tween=gsap.fromTo(position,{t:0},{t:1,duration:14,ease:'none',repeat:-1,paused:true,onUpdate:draw});play.current=tween;
 return()=>{tween.kill();observer.disconnect();play.current=null}},[]);
 useEffect(()=>{play.current?.paused(paused||Boolean(reduced))},[paused,reduced]);
 return <div className="mapSample"><img src="territorio.webp" alt="Representação ilustrativa dos talhões da Fazenda Horizonte" loading="lazy"/><canvas ref={ref} aria-hidden="true"/><span className="mapLabel field">Talhão Norte</span><span className="mapLabel store">Armazém</span><div className="mapBottom"><span><i/> CG-002 · rota simulada</span>{!reduced&&<button onClick={()=>setPaused(!paused)} aria-label={paused?'Reproduzir trajeto ilustrativo':'Pausar trajeto ilustrativo'} aria-pressed={!paused}><Icon type={paused?'play':'pause'} size={14}/> {paused?'Reproduzir':'Pausar'}</button>}</div></div>
}
function Preview(){return <section className="sample" id="demonstracao"><div className="wrap sampleLayout"><div className="sampleText"><span className="kicker light"><i/>Operação demonstrativa</span><h2>Uma manhã na<br/>Fazenda Horizonte.</h2><p>Abra uma carga de soja, confirme o peso na balança e acompanhe a atualização da produção e da margem.</p><div className="metricsHome"><Metric value={328} suffix="ha" label="área mapeada"/><Metric value={3} label="talhões"/><Metric value={6} label="equipamentos"/></div><a className="button lime" href={appLink('cargas')}>Acompanhar a operação <Icon/></a></div><div className="mapFrame"><div className="mapTop"><b><Icon type="pin" size={15}/> Boa Vista, RR</b><span>Fazenda fictícia</span></div><MapSample/></div></div></section>}
function Book(){return <section className="wrap bookSection" id="caderno"><div className="bookSymbol"><Icon type="book" size={31}/></div><div className="bookCopy"><h2>Caderno do projeto</h2><p>Consulte os fluxos da fazenda, a arquitetura do sistema e o plano de implantação.</p></div><div className="bookLinks"><a href="caderno.html" className="button dark">Ler online <Icon size={16}/></a><a href="caderno.pdf" className="pdfLink" download>Baixar PDF</a></div></section>}
export default function Home(){return <MotionConfig reducedMotion="user"><a className="skip" href="#conteudo">Pular para o conteúdo</a><Header/><main id="conteudo"><Hero/><Solutions/><Preview/><Book/></main><footer className="siteFoot"><div className="wrap"><Logo/><nav aria-label="Rodapé"><a href={appLink('diretoria')}>Painel do proprietário</a><a href="fazenda.html">Minha fazenda</a><a href="photos/creditos.html">Créditos fotográficos</a></nav></div></footer></MotionConfig>}
