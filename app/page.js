"use client";
import { useState, useEffect, useRef, useMemo } from "react";

const examples = [
  { icon:"globe", name:"Research a topic", description:"Find and compare information", prompt:"Compare Redis Streams and Kafka for event-driven AI agent workflows, including their tradeoffs." },
  { icon:"code", name:"Design a system", description:"Turn an idea into a technical plan", prompt:"Design a reliable FastAPI-based task orchestration platform with persistent memory and retries." },
  { icon:"calculator", name:"Analyze & calculate", description:"Break down a quantitative problem", prompt:"Calculate (1200 * 1.08) - 950 and explain the result in a simple business scenario." }
];
const iconPaths = {
  logo: <><path d="M12 2 22 8v8l-10 6-10-6V8Z"/><path d="m2 8 10 6 10-6M12 14v8M7 5l10 6"/></>,
  plus:<path d="M12 5v14M5 12h14"/>,
  menu:<><path d="M4 7h16M4 12h16M4 17h16"/></>,
  chat:<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l2-4a8.5 8.5 0 1 1 15-4.5Z"/>,
  globe:<><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/></>,
  code:<><path d="m8 6-6 6 6 6M16 6l6 6-6 6M14 3l-4 18"/></>,
  calculator:<><rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M8 7h8M8 11h1m6 0h1M8 15h1m6 0h1M8 18h1m6 0h1"/></>,
  arrow:<path d="M7 14l5-5 5 5M12 9v11"/>,
  arrowRight:<path d="M5 12h14m-6-6 6 6-6 6"/>,
  check:<path d="m5 12 4 4L19 6"/>,
  clock:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  copy:<><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></>,
  external:<><path d="M13 5h6v6M19 5l-9 9M10 5H5v14h14v-5"/></>,
  network:<><circle cx="12" cy="5" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="M12 7v5M5 16v-4h14v4"/></>,
  spark:<><path d="M12 3c0 5.5 3.5 9 9 9-5.5 0-9 3.5-9 9 0-5.5-3.5-9-9-9 5.5 0 9-3.5 9-9Z"/></>,
  shield:<path d="m12 3 8 3v6c0 6-8 9-8 9s-8-3-8-9V6l8-3Z"/>,
  trash:<><path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6m4-6v6"/></>,
  close:<path d="m6 6 12 12M18 6 6 18"/>,
  stop:<rect x="7" y="7" width="10" height="10" rx="1"/>,
  error:<><circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 4v.01"/></>,
  info:<><circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.01"/></>
};
function Icon({name, size=18, className=""}) {return <svg className={className} aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">{iconPaths[name] || iconPaths.spark}</svg>}
function safeUrl(value){try{let u=new URL(value);return u.protocol==="https:"||u.protocol==="http:"?u.href:null}catch{return null}}
function textWithLinks(text){return String(text||"").split(/(\*\*[^*]+\*\*|\x60[^`]+\x60|\[[^\]]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s<>()]+)/g).map((p,i)=>{
  if(p.startsWith("**")&&p.endsWith("**")) return <strong key={i}>{p.slice(2,-2)}</strong>;
  if(p[0]==="`"&&p.at(-1)==="`") return <code key={i}>{p.slice(1,-1)}</code>;
  const markdown=p.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);let url=safeUrl(markdown?.[2]||p);
  return url?<a key={i} href={url} target="_blank" rel="noopener noreferrer">{markdown?.[1]||p}</a>:p;
})}
function Answer({text}){let lines=String(text||"").split("\n");return <div className="answer-text">{lines.map((line,i)=>{if(/^#{1,4}\s/.test(line))return <h3 key={i}>{textWithLinks(line.replace(/^#{1,4}\s/,""))}</h3>;if(/^[-*]\s/.test(line))return <div className="bullet-line" key={i}><span>•</span><div>{textWithLinks(line.slice(2))}</div></div>;if(!line.trim())return <div key={i} className="line-gap"/>;return <p key={i}>{textWithLinks(line)}</p>})}</div>}
function stringify(value){ if(typeof value==="string") return value; if(value==null) return ""; return JSON.stringify(value,null,2); }
function getSource(source){if(typeof source==="string") return {title:source,url:safeUrl(source)};return {title:source?.title||source?.url||source?.link||"Source",url:safeUrl(source?.url||source?.link),snippet:source?.snippet||source?.content}}
function roleIcon(role){const r=String(role).toLowerCase();return r.includes("research")||r.includes("search")?"globe":r.includes("math")||r.includes("calcul")?"calculator":r.includes("code")||r.includes("engineer")?"code":r.includes("plan")||r.includes("coordin")?"network":"spark"}
function statusLabel(status){return ({pending:"Queued",queued:"Queued",running:"In progress",working:"In progress",started:"In progress",complete:"Complete",completed:"Complete",done:"Complete",success:"Complete",failed:"Failed",error:"Failed",skipped:"Skipped"})[status]||status||"Queued"}
function normalizedStatus(status){const label=statusLabel(status);return label==="Complete"?"done":label==="In progress"?"active":label==="Failed"?"failed":label==="Skipped"?"skipped":"queued"}
const STORAGE_KEY="agentic-orbit-v1";
const SESSION_KEY="agentic-orbit-session-v1";
function browserSession(){let id=sessionStorage.getItem(SESSION_KEY);if(!id){id=globalThis.crypto.randomUUID();sessionStorage.setItem(SESSION_KEY,id)}return id}

export default function Home(){
 const [config,setConfig]=useState({demo:true,authRequired:false});
 const [configLoaded,setConfigLoaded]=useState(false);
 const [runs,setRuns]=useState([]);
 const [activeId,setActiveId]=useState(null);
 const [prompt,setPrompt]=useState("");
 const [mode,setMode]=useState("demo");
 const [token,setToken]=useState("");
 const [showAuth,setShowAuth]=useState(false);
 const [pending,setPending]=useState(false);
 const [copied,setCopied]=useState(false);
 const [hydrated,setHydrated]=useState(false);
 const [mobileNav,setMobileNav]=useState(false);
 const [error,setError]=useState("");
 const [notice,setNotice]=useState("");
 const [detailsOpen,setDetailsOpen]=useState(true);
 const cancelRef=useRef(null);
 const inputRef=useRef(null);
 const outputRef=useRef(null);
 const activeRun=runs.find(r=>r.id===activeId);
 const completed=activeRun?.tasks?.filter(t=>normalizedStatus(t.status)==="done").length||0;
 const sources=useMemo(()=>{const s=(activeRun?.tasks||[]).flatMap(t=>Array.isArray(t.sources)?t.sources:[]).map(getSource);return s.filter((x,i)=>s.findIndex(y=>y.url===x.url&&y.title===x.title)===i)},[activeRun]);
 useEffect(()=>{try{const raw=JSON.parse(sessionStorage.getItem(STORAGE_KEY)||"[]");if(Array.isArray(raw))setRuns(raw.map(r=>r.status==="running"?{...r,status:"stopped"}:r))}catch{}setHydrated(true);
  fetch("/api/config",{cache:"no-store"}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(c=>{setConfig(c);setMode(c.demo||c.authRequired?"demo":"live");if(c.authRequired)setShowAuth(true);setConfigLoaded(true)}).catch(()=>setError("Configuration service unavailable. Refresh the page to retry."));
 },[]);
 useEffect(()=>{if(hydrated){try{sessionStorage.setItem(STORAGE_KEY,JSON.stringify(runs.slice(0,30)))}catch{}}},[runs,hydrated]);
 useEffect(()=>{if(outputRef.current&&pending){outputRef.current.scrollTop=outputRef.current.scrollHeight}},[activeRun?.answer,pending]);
 const newMission=()=>{if(pending)return;setActiveId(null);setPrompt("");setError("");setMobileNav(false);inputRef.current?.focus()};
 function change(id,updater){setRuns(prev=>prev.map(r=>r.id===id?updater(r):r))}
 async function runMission(text=prompt){
   const task=String(text).trim();if(!task||pending||!configLoaded)return;
   if(config.authRequired&&mode==="live"&&!token.trim()){setShowAuth(true);setError("Live mode requires the workspace access token. Demo mode is available without external model credentials.");return}
   setPrompt("");setError("");setNotice("");setPending(true);setDetailsOpen(true);setMobileNav(false);
   const id=globalThis.crypto?.randomUUID?.()||String(Date.now());setActiveId(id);
   const history=activeRun?.answer?[...(activeRun.history||[]),{role:"user",content:activeRun.prompt},{role:"assistant",content:activeRun.answer}].slice(-10):[];
   setRuns(prev=>[{id,prompt:task,createdAt:new Date().toISOString(),tasks:[],answer:"",mode,status:"running",history},...prev]);
   const controller=new AbortController();cancelRef.current=controller;
   let finished=false;
   function processEvent(event){
     if(event.type==="plan"){
       change(id,r=>({...r,tasks:(event.tasks||[]).map((t,i)=>({...t,id:String(t.id??i),status:"pending"}))}));
     } else if(event.type==="step"){
       change(id,r=>({...r,tasks:r.tasks.map(t=>String(t.id)===String(event.id)?{...t,status:event.status||t.status,message:event.message??t.message,result:event.result??t.result,sources:event.sources??t.sources}:t)}))
     } else if(event.type==="token"){change(id,r=>({...r,answer:r.answer+String(event.text||"")}))}
     else if(event.type==="notice"){setNotice(event.message||"A service is unavailable; fallback results may be shown.");}
     else if(event.type==="done"){finished=true;change(id,r=>({...r,answer:event.answer??r.answer,status:"done",runId:event.runId||r.id}))}
     else if(event.type==="error"){finished=true;const m=event.message||"The mission could not be completed.";setError(m);change(id,r=>({...r,status:"error",error:m}))}
   }
   try{
     const headers={"Content-Type":"application/json"};if(token.trim()) headers.Authorization="Bearer "+token.trim();
     const res=await fetch("/api/run",{method:"POST",headers,body:JSON.stringify({prompt:task,history,demo:mode==="demo",sessionId:browserSession()}),signal:controller.signal});
     if(!res.ok){let data={};try{data=await res.json()}catch{}throw Error(data.message||data.error||"Request failed ("+res.status+")")}
     if(!res.body)throw Error("Streaming unavailable.");
     const reader=res.body.getReader();const decoder=new TextDecoder();let buffer="";
     const parseLine=line=>{let trimmed=line.trim();if(!trimmed||trimmed.startsWith(":"))return; if(trimmed.startsWith("data:"))trimmed=trimmed.slice(5).trim(); if(trimmed==="[DONE]")return; try{processEvent(JSON.parse(trimmed))}catch{}};
     while(true){const {value,done}=await reader.read();if(done)break;buffer+=decoder.decode(value,{stream:true});const lines=buffer.split("\n");buffer=lines.pop()||"";lines.forEach(parseLine)}
     buffer+=decoder.decode();if(buffer.trim())parseLine(buffer);
     if(!finished){setError("Connection closed before the run was confirmed complete.");change(id,r=>({...r,status:"error",error:"The stream ended unexpectedly."}))}
   }catch(e){if(e.name==="AbortError"){change(id,r=>({...r,status:"stopped"}))}else{setError(e.message||"Unexpected error");change(id,r=>({...r,status:"error",error:e.message}))}}
   finally{cancelRef.current=null;setPending(false)}
 }
 const copyAnswer=async()=>{try{await navigator.clipboard.writeText(activeRun.answer);setCopied(true);setTimeout(()=>setCopied(false),1600)}catch{setError("Clipboard unavailable in this browser.")}}
 const clearHistory=()=>{if(pending)return;setRuns([]);setActiveId(null);setError("");};
 return <div className="app-shell">
  {mobileNav&&<button className="nav-overlay" aria-label="Close menu" onClick={()=>setMobileNav(false)}/>}
  <aside className={"sidebar "+(mobileNav?"is-open":"")}>
   <div className="brand"><div className="brand-mark"><Icon name="logo" size={25}/></div><div><strong>Orbit</strong><span>AGENTIC AI STUDIO</span></div></div>
   <button className="new-mission" disabled={pending} onClick={newMission}><Icon name="plus" size={19}/>New mission<kbd>+</kbd></button>
   <div className="section-label">WORKSPACE</div>
   <button className={"nav-item "+(!activeRun?"selected":"")} onClick={newMission} disabled={pending}><Icon name="network"/> Agent workspace</button>
   <div className="history-heading"><div className="section-label">RECENT MISSIONS</div>{runs.length>0&&<button title="Clear session history" className="icon-btn tiny" disabled={pending} onClick={clearHistory} aria-label="Clear history"><Icon name="trash" size={15}/></button>}</div>
   <div className="history-list">{runs.length===0?<span className="muted empty-history">Your missions will appear here.</span>:runs.map(r=><button className={"history-item "+(r.id===activeId?"selected":"")} key={r.id} disabled={pending} onClick={()=>{setActiveId(r.id);setPrompt("");setError(r.error||"");setMobileNav(false)}} title={r.prompt}><Icon name="chat" size={16}/><span>{r.prompt}</span><i className={"mini-status "+r.status}/></button>)}</div>
   <div className="sidebar-footer"><div className="workspace-card"><span className="status-dot"/><div><strong>AI workspace</strong><span>{configLoaded?"Ready for missions":"Connecting…"}</span></div></div><p>Built for coordinated intelligence.</p><div className="version"><span>ORBIT / 2.0</span><span>Agentic System</span></div></div>
  </aside>
  <main className="main-area">
   <header className="topbar"><div className="breadcrumbs"><button className="icon-btn mobile-menu" aria-label="Open menu" onClick={()=>setMobileNav(true)}><Icon name="menu"/></button><Icon name="network" size={18}/><span>Workspace</span><span className="separator">/</span><strong>{activeRun?"Mission console":"New mission"}</strong></div>
    <div className="top-actions">{config.authRequired&&<button onClick={()=>setShowAuth(v=>!v)} className="icon-btn auth-btn" title="Access settings" aria-label="Access settings"><Icon name="shield"/></button>}<div className="mode-switch" role="group" aria-label="Execution mode"><button disabled={pending} className={mode==="demo"?"on":""} onClick={()=>setMode("demo")}>Demo</button><button disabled={pending||config.demo} className={mode==="live"?"on":""} onClick={()=>setMode("live")} title={config.demo?"Configure server API key to enable live mode":"Live agent mode"}>Live</button></div></div>
   </header>
   {showAuth&&<div className="auth-panel"><div><strong>Live access</strong><p>{config.authRequired?"The workspace access token is required for live missions.":"Live access is managed by the server."} Tokens are only kept in this browser session.</p></div><input type="password" autoComplete="off" aria-label="Access token" placeholder="Workspace access token" value={token} onChange={e=>setToken(e.target.value)}/><button className="icon-btn" aria-label="Close access settings" onClick={()=>setShowAuth(false)}><Icon name="close"/></button></div>}
   <div className="workspace">
    {activeRun?<><section className="mission-main">
      <div className="mission-label"><span className="live-indicator"/> MISSION CONSOLE <span className="badge">{activeRun.mode==="demo"?"Demo run":"Live run"}</span></div>
      <h1 className="mission-title">{activeRun.prompt}</h1>
      <div className="mission-info"><span><Icon name="clock" size={15}/>{new Date(activeRun.createdAt).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})}</span><span><Icon name="network" size={15}/>{activeRun.tasks.length} specialized steps</span><span className={"run-status "+activeRun.status}>{activeRun.status==="running"?"In progress":activeRun.status==="done"?"Completed":activeRun.status==="stopped"?"Stopped":"Needs attention"}</span></div>
      <div className="output-card"><div className="card-header"><div className="card-title"><div className="logo-small"><Icon name="spark" size={19}/></div><div><strong>Mission report</strong><span>{activeRun.status==="running"?"Agents coordinating and synthesizing":"Synthesized response"}</span></div></div>{activeRun.answer&&<button onClick={copyAnswer} title="Copy answer" className="icon-btn"><Icon name={copied?"check":"copy"}/></button>}</div>
       <div className="report-scroll" ref={outputRef}>{activeRun.answer?<Answer text={activeRun.answer}/>:<div className="waiting">{activeRun.status==="running"?<div className="loading-ring"/>:<Icon name="info" size={31}/>}<strong>{activeRun.status==="running"?"Agents are working on your mission":activeRun.status==="error"?"Mission interrupted":"Mission stopped"}</strong><p>{activeRun.status==="running"?"The final response will stream here as it becomes available.":activeRun.error||"Start a new mission to try again."}</p></div>}{pending&&activeRun.answer&&<span className="stream-caret"/>}</div>
      </div>
      {sources.length>0&&<div className="source-card"><div className="section-label">SOURCE MATERIAL · {sources.length}</div><div className="source-list">{sources.map((s,i)=>s.url?<a key={i} href={s.url} target="_blank" rel="noopener noreferrer" title={s.snippet||s.title}><Icon name="globe" size={16}/><span>{s.title}</span><Icon name="external" size={13}/></a>:<div key={i} className="source-tag"><Icon name="info" size={16}/>{s.title}</div>)}</div></div>}
      <button className="details-toggle" onClick={()=>setDetailsOpen(v=>!v)}><Icon name="network" size={16}/>{detailsOpen?"Hide":"Show"} execution trace</button>
      <div className="follow-up"><form className="compose-box compact" onSubmit={e=>{e.preventDefault();runMission()}}><textarea ref={inputRef} value={prompt} onChange={e=>setPrompt(e.target.value)} rows={2} maxLength={3000} placeholder="Ask a follow-up or start a related mission..." onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();runMission()}}} disabled={pending}/><div className="compose-footer"><span><Icon name="spark" size={15}/> Context retained in this session</span>{pending?<button className="send-btn stop-btn" type="button" aria-label="Stop current stream" onClick={()=>cancelRef.current?.abort()}><Icon name="stop"/></button>:<button className="send-btn" type="submit" disabled={!prompt.trim()||!configLoaded} aria-label="Send mission"><Icon name="arrow"/></button>}</div></form></div>
     </section>
     {detailsOpen&&<aside className="trace-panel"><div className="trace-heading"><Icon name="network" size={19}/><div><h2>Execution trace</h2><p>Multi-agent orchestration</p></div></div><div className="progress-row"><span>AGENT PROGRESS</span><strong>{completed}/{activeRun.tasks.length}</strong></div><div className="progress-track"><i style={{width:(activeRun.tasks.length?100*completed/activeRun.tasks.length:0)+"%"}}/></div>
      <div className="trace-list">{activeRun.tasks.length===0?<p className="muted">Waiting for the coordinator to return a plan.</p>:activeRun.tasks.map((t,i)=><div className={"trace-step "+normalizedStatus(t.status)} key={t.id}><div className="trace-icon"><Icon name={roleIcon(t.role)} size={17}/></div><div className="trace-content"><div className="step-meta"><span>STEP {String(i+1).padStart(2,"0")} · {t.role||"Agent"}</span><span className="step-state">{normalizedStatus(t.status)==="done"?<Icon name="check" size={13}/>:normalizedStatus(t.status)==="active"?<i className="pulse-dot"/>:null}{statusLabel(t.status)}</span></div><h3>{t.title||t.role}</h3>{t.dependsOn?.length>0&&<small>Depends on {t.dependsOn.join(", ")}</small>}{t.message&&<p>{stringify(t.message)}</p>}{t.result&&<details><summary>View output</summary><p>{stringify(t.result)}</p></details>}</div></div>)}</div>
      <div className="trace-note"><Icon name="info" size={17}/><p>Independent steps can execute in parallel. Dependent steps wait for their prerequisites.</p></div>
     </aside>}</>:<section className="welcome">
      <div className="welcome-inner"><div className="hero-emblem"><Icon name="logo" size={44}/><span className="orb-ring ring-one"/><span className="orb-ring ring-two"/></div><div className="hero-kicker"><span className="status-dot"/> MULTI-AGENT INTELLIGENCE</div><h1>Give your ideas<br/><span>a team of minds.</span></h1><p>Delegate complex missions to a coordinated network of specialized AI agents. Plan, research, analyze and synthesize, all in one workspace.</p>
      <form className="compose-box" onSubmit={e=>{e.preventDefault();runMission()}}><textarea ref={inputRef} value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="What would you like your agents to work on?" rows={3} maxLength={3000} aria-label="Mission instructions" onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();runMission()}}}/><div className="compose-footer"><div className="compose-caption"><Icon name="network" size={17}/><span>Adaptive agent team</span><span className="mini-divider"/> <span>Enter to launch</span></div><button type="submit" className="send-btn" disabled={!prompt.trim()||!configLoaded} aria-label="Launch mission"><Icon name="arrow" size={21}/></button></div></form>
      <div className="examples"><div className="section-label">EXPLORE A MISSION</div><div className="example-grid">{examples.map(e=><button className="example-card" key={e.name} onClick={()=>{setPrompt(e.prompt); inputRef.current?.focus()}}><div className="example-icon"><Icon name={e.icon} size={19}/></div><strong>{e.name}</strong><span>{e.description}</span><Icon name="arrowRight" className="example-arrow" size={16}/></button>)}</div></div>
      <p className="mode-note"><Icon name="info" size={15}/>{mode==="demo"?"Demo mode uses deterministic tool selection, a calculator and public Wikipedia search, without calling an AI model. Configure model credentials for live runs.":"Live mode uses configured AI models and available tools. Verify important outputs."}</p>
      </div>
     </section>}
   </div>
   {notice&&!error&&<div className="error-banner notice-banner" role="status"><Icon name="info" size={19}/><span>{notice}</span><button onClick={()=>setNotice("")} className="icon-btn" aria-label="Dismiss notification"><Icon name="close" size={16}/></button></div>}
   {error&&<div className="error-banner" role="alert"><Icon name="error" size={19}/><span>{error}</span><button onClick={()=>setError("")} className="icon-btn" aria-label="Dismiss error"><Icon name="close" size={16}/></button></div>}
   <footer className="app-footer"><span><span className="status-dot"/> {mode==="demo"?"Demo runtime":"Live runtime"}</span><span>{mode==="live"&&config.model?config.model:"Agentic AI System"} <span className="separator">·</span> Orbit workspace</span></footer>
  </main>
 </div>
}
