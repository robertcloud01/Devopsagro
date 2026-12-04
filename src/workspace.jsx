import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {createClient} from '@supabase/supabase-js';
import project from './project.json';
import Connections from './connections';
const db=createClient(project.url,project.key);
const categories=['Colheitadeira','Trator','Caminhão','Adubadora','Pulverizador','Outro'];
const centers=['Combustível','Oficina','Equipe','Frete','Insumos'];
const currency=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
async function query(request){const {data,error}=await request;if(error)throw error;return data}
function Dashboard({user}){
 const [farms,setFarms]=useState([]),[id,select]=useState(''),[detail,setDetail]=useState(null),[tick,refresh]=useState(0),[message,say]=useState(''),[busy,lock]=useState(false);
 const farm=farms.find(f=>f.id===id),owner=farm?.owner_id===user.id;
 useEffect(()=>{let alive=true;query(db.from('agro_farms').select('id,name,owner_id').order('name')).then(rows=>{if(alive){setFarms(rows);select(rows[0]?.id||'')}}).catch(e=>alive&&say(e.message));return()=>{alive=false}},[user.id]);
 useEffect(()=>{let alive=true;setDetail(null);if(!farm)return;
 Promise.all([query(db.from('agro_machines').select('code,category').eq('farm_id',id).order('code')),owner?query(db.from('agro_budgets').select('month,center,amount').eq('farm_id',id).order('month',{ascending:false})):[],owner?query(db.from('agro_members').select('user_id').eq('farm_id',id)):[]]).then(([fleet,budgets,members])=>alive&&setDetail({id,fleet,budgets,members})).catch(e=>alive&&say(e.message));return()=>{alive=false}},[farm,id,owner,tick]);
 const run=async action=>{if(busy)return;lock(true);say('');try{await action()}catch(e){say(e.message)}finally{lock(false)}};
 const submit=fn=>e=>{e.preventDefault();const form=e.currentTarget;const fields=Object.fromEntries(new FormData(form));run(async()=>{await fn(fields);form.reset();refresh(v=>v+1)})};
 return <><p role="status">{message}</p><section><h1>Minha fazenda</h1><p>{user.email}</p><p>Seu código para entrar na equipe de um proprietário: <code>{user.id}</code></p><button disabled={busy} onClick={()=>run(()=>query(db.auth.signOut()))}>Sair</button></section>
 <section><h2>Fazendas vinculadas</h2>{farms.length>0&&<label>Unidade<select value={id} onChange={e=>select(e.target.value)}>{farms.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</select></label>}
 <form onSubmit={submit(async v=>{const f=await query(db.from('agro_farms').insert({name:v.name.trim()}).select('id,name,owner_id').single());setFarms(old=>[...old,f]);select(f.id);say('Fazenda criada.')})}><label>Nome da nova fazenda<input name="name" required maxLength="100"/></label><button disabled={busy}>Criar fazenda</button></form></section>
 {farm&&<section><h2>{farm.name}</h2><p>Perfil nesta unidade: {owner?'proprietário':'equipe'}.</p>{detail?.id!==id?<p>Consultando registros…</p>:<><h3>Frota</h3>{detail.fleet.length?<ul>{detail.fleet.map(m=><li key={m.code}>{m.code} · {m.category}</li>)}</ul>:<p>Nenhuma máquina cadastrada.</p>}{owner&&<>
 <form onSubmit={submit(async v=>{await query(db.from('agro_machines').insert({farm_id:id,code:v.code.trim().toUpperCase(),category:v.category}));say('Máquina cadastrada.')})}><label>Prefixo<input name="code" required maxLength="24"/></label><label>Categoria<select name="category">{categories.map(x=><option key={x}>{x}</option>)}</select></label><button disabled={busy}>Cadastrar máquina</button></form>
 <h3>Orçamentos mensais</h3><ul>{detail.budgets.map(b=><li key={b.month+b.center}>{b.month.slice(0,7)} · {b.center} · {currency.format(b.amount)}</li>)}</ul><form onSubmit={submit(async v=>{await query(db.from('agro_budgets').upsert({farm_id:id,month:v.month+'-01',center:v.center,amount:Number(v.amount)},{onConflict:'farm_id,month,center'}));say('Limite salvo.')})}><label>Mês<input required name="month" type="month"/></label><label>Centro de custo<select name="center">{centers.map(x=><option key={x}>{x}</option>)}</select></label><label>Limite em reais<input required name="amount" type="number" min="0" max="999999999999.99" step=".01"/></label><button disabled={busy}>Salvar limite</button></form>
 <h3>Acesso da equipe</h3><p>Integrantes podem consultar a frota desta unidade.</p><ul>{detail.members.map(m=><li key={m.user_id}><code>{m.user_id}</code><button disabled={busy} onClick={()=>run(async()=>{await query(db.from('agro_members').delete().eq('farm_id',id).eq('user_id',m.user_id));refresh(v=>v+1);say('Acesso removido.')})}>Remover acesso</button></li>)}</ul>
 <form onSubmit={submit(async v=>{await query(db.from('agro_members').insert({farm_id:id,user_id:v.member.trim()}));say('Acesso concedido.')})}><label>Código do integrante<input required name="member" maxLength="36" minLength="36"/></label><button disabled={busy}>Adicionar integrante</button></form></>}</>}</section>}{farm && owner && <Connections/>}</>
}
function App(){
 const [user,setUser]=useState(undefined),[message,say]=useState(''),[busy,lock]=useState(false),[signup,mode]=useState(false);
 useEffect(()=>{const {data}=db.auth.onAuthStateChange((_e,s)=>setUser(s?.user||null));return()=>data.subscription.unsubscribe()},[]);
 if(user===undefined)return <section>Verificando sessão…</section>;
 if(user)return <Dashboard key={user.id} user={user}/>;
 return <section><h1>{signup?'Criar conta':'Entrar na fazenda'}</h1><p role="status">{message}</p><form onSubmit={async e=>{e.preventDefault();if(busy)return;lock(true);say('');const credentials=Object.fromEntries(new FormData(e.currentTarget));try{if(signup){const data=await query(db.auth.signUp({...credentials,options:{emailRedirectTo:location.origin+location.pathname}}));if(!data.session){say('Confira seu e-mail de confirmação. Depois, volte e entre com sua senha.');mode(false)}}else{await query(db.auth.signInWithPassword(credentials))}}catch(err){say(err.message)}finally{lock(false)}}}><label>E-mail<input name="email" type="email" autoComplete="email" required/></label><label>Senha<input name="password" type="password" autoComplete={signup?'new-password':'current-password'} minLength={signup?8:1} required/></label><button disabled={busy}>{signup?'Cadastrar':'Entrar'}</button></form><button disabled={busy} onClick={()=>{mode(!signup);say('')}}>{signup?'Já tenho conta':'Criar minha conta'}</button></section>
}
createRoot(document.querySelector('#workspace')).render(<App/>);
