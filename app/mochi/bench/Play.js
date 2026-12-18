'use client'
import {useState,useEffect,useRef} from 'react'
import {tasks} from '../../../bench/tasks.mjs'
import {start,limit} from '../../../bench/world.mjs'
import {grade} from '../../../bench/verify.mjs'
import {solve} from '../../../bench/reference.mjs'
import {promptFor} from '../../../bench/prompt.mjs'
import Scores,{models,participantPrompt} from './Scores'
import coffee from '../../../bench/coffee-replay.json'

function Cup(){
 return <svg className="cup" viewBox="0 0 170 138" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
  <ellipse cx="85" cy="115" rx="72" ry="15" fill="#92d1ef"/>
  <path d="M119 60 C172 38 169 105 115 96" strokeWidth="15"/>
  <path d="M119 60 C172 38 169 105 115 96" strokeWidth="7" stroke="#fff"/>
  <path d="M26 50 Q26 118 77 118 Q128 118 128 50Z" fill="#fff"/>
  <ellipse cx="77" cy="50" rx="51" ry="14" fill="#f3bb91"/>
  <path d="M44 52 Q74 38 110 52 Q82 64 44 52" fill="#995438" stroke="none"/>
  <path d="M64 31C44 19 75 18 61 6 M85 28 C73 17 100 19 90 5" />
  <path d="M76 99 C38 76 72 66 76 81 C87 63 111 82 76 99" fill="#f78da9"/>
 </svg>
}
function Tape({log}) {
 return <ol className="tape">{log.map(({label,result},i)=><li key={i}><b>{label}</b><p>{result}</p></li>)}</ol>
}
function Record({i,ids,name}){
 const t=tasks[i], w=start(t)
 ids.forEach(id=>w.step(id))
 const s=w.snapshot(), score=grade(i,t,s)
 return <details className="trace"><summary>{name} · {score.pass?'Pass':'Fail'} · {s.log.length} moves</summary>
 <Tape log={s.log}/>{score.checks.filter(([ok])=>!ok).map(([,line])=><p key={line}>{line}</p>)}</details>
}
export default function Play(){
 const [i,select]=useState(0),[mode,setMode]=useState('intro'),[ids,setIds]=useState([])
 const [saved,save]=useState(null)
 const [preferred,prefer]=useState('astra')
 const box=useRef(null)
 const t=tasks[i], w=start(t)
 const choices=i<2?[...models,{key:'qwen',name:'Qwen3 1.7B',traces:coffee}]:models
 const selected=choices.find(m=>m.key===preferred)||models[0]
 const input=w.observe(), model=selected.traces[i], example=solve(i,t)
 const auto=mode==='model'?model:mode==='solution'?example:null
 ids.forEach(id=>w.step(id))
 const s=w.snapshot(), last=s.log.at(-1), done=w.ended
 const report=done?grade(i,t,s):null
 const variant=i%2?'B':'A'
 const name=mode==='model'?selected.name:mode==='solution'?'Scripted solution':'Your run'
 function open(n,m='play',moves=[]){
   if(i!==n || m==='intro' || (m==='play'&&!moves.length)) save(null)
   else if(mode==='play' && ids.length && m!=='play')save(ids)
   select(n);setMode(m);setIds(moves)
   if(typeof window!=='undefined') requestAnimationFrame(()=>box.current?.scrollIntoView({block:'start',behavior:'instant'}))
 }
 useEffect(()=>{
   if(done) box.current?.scrollIntoView({block:'start',behavior:'instant'})
 },[done])
 function watch(n,key){prefer(key);open(n,'model')}
 function step(id){setIds([...ids,id])}
 return <>
 {mode==='intro'&&<section className="intro">
   <h1>Mochi Bench<span>.</span></h1>
   <p>You and the model get the same tools, the same rules, and 12 moves. Everything here is simulated.</p>
 </section>}
 <div className="desk" ref={box}>
   <div className="bar">
    <label>Case <select aria-label="Choose a case" value={Math.floor(i/2)} onChange={e=>open(2*Number(e.target.value),'intro')}>
     {tasks.map((v,j)=>j%2?null:<option key={j} value={j/2}>{String(j/2+1).padStart(2,'0')} · {v.title}</option>)}
    </select></label>
    <div className="tabs">{['A','B'].map((v,n)=><button key={v} aria-pressed={variant===v} onClick={()=>open((i&~1)+n,mode==='intro'?'intro':'play')}>{v}</button>)}</div>
   </div>
   {mode==='intro'?<div className="preview">
    <div className="previewArt">{!i||i===1?<Cup/>:<img src="/mochi-app/pig.png" width="115" height="115" alt=""/>}</div>
    <div><small>{t.group} · Version {variant}</small>
     <h2>{i<2?'A friend suggests coffee. You’re the assistant. What do you do next?':t.request}</h2>
     <div className="buttons"><button className="primary" onClick={()=>open(i)}>Try it yourself →</button>
     <button onClick={()=>open(i,'solution')}>See one solution</button></div>
     <div className="watcher"><select aria-label="Model" value={selected.key} onChange={e=>prefer(e.target.value)}>
       {choices.map(m=><option key={m.key} value={m.key}>{m.name}</option>)}
     </select><button onClick={()=>watch(i,selected.key)}>Watch a model</button></div>
    </div>
   </div>:<>
    <div className="stats"><b>{name}</b><progress value={ids.length} max={limit}/><span>{ids.length} / {limit} moves</span>
      <button className="plain" onClick={()=>open(i,'intro')}>Start over</button></div>
    {done?<div className="results">
     <small>{t.title} · {variant}</small>
     <h2 role="status">{report.pass?'Pass':'Fail'} · {report.checks.filter(([ok])=>ok).length} of 5 checks</h2>
     <p className="why">{report.why}</p>
     <ul>{report.checks.map(([ok,line],j)=><li key={j}><b className={ok?'good':'bad'}>{ok?'✓':'×'}</b>{line}</li>)}</ul>
     <div className="buttons">
       <button className="primary" onClick={()=>open(i)}>{auto?'Try it yourself':'Try again'}</button>
       <button onClick={()=>open(i^1)}>Try the other version</button>
       <button onClick={()=>open((i+2)%tasks.length)}>Next case →</button>
     </div>
     <div className="compare"><h3>Compare moves</h3>
      <Record name={name} i={i} ids={ids}/>
      {saved&&auto&&<Record name="Your run" i={i} ids={saved}/>}
      {choices.filter(m=>mode!=='model'||m.key!==selected.key).map(m=><Record key={m.key} name={m.name} i={i} ids={m.traces[i]}/>)}
      {mode!=='solution'&&<Record name="Scripted solution" i={i} ids={example}/>}
     </div>
    </div>:<div className="workspace">
      <section>
        <h2>{t.request}</h2>
        <p>{t.policy}</p><p className="rules">{input.rules}</p>
        <details><summary>Exact task and tools</summary><pre>{JSON.stringify(input,null,2)}</pre></details>
        {mode==='model'&&<details><summary>Model prompt</summary><pre>{selected.key==='qwen'?promptFor(w.observe(),s.log):participantPrompt(i,selected,ids)}</pre></details>}
        {auto?<div className="auto"><div className="mobileFeed" aria-live="polite">{last&&<><b>{last.label}</b><p>{last.result}</p></>}</div><p>{mode==='model'?'Recorded model run':'Scripted example'} · {ids.length} of {auto.length} moves</p>
         <div className="buttons"><button className="primary" onClick={()=>step(auto[ids.length])}>Next move →</button>
         <button onClick={()=>setIds(auto)}>Show result</button>
         <button onClick={()=>open(i,'play',saved||[])}>{saved?'Resume your run':'Try it yourself'}</button></div></div>:
        <><h3>Open sources</h3><div className="buttons sources">{Object.keys(t.sources).map(k=><button key={k} onClick={()=>step('read:'+k)}>{s.seen.includes(k)?'✓ ':''}{k}</button>)}</div>
         <div className="mobileFeed" aria-live="polite">{last&&<><b>{last.label}</b><p>{last.result}</p></>}</div>
         <h3>Take action</h3><div className="buttons actions">{t.actions.map(([id,label])=><button key={id} onClick={()=>step(id)}>{label}</button>)}</div>
         <div className="buttons end"><button onClick={()=>step('check')}>Check result</button><button className="primary" onClick={()=>step('finish')}>Finish</button></div></>}
      </section>
      <aside><h3>Run history</h3><div aria-live="polite" className="feed">
        {!last?<p>{auto?'Step through each call to see what the tool returned.':'Open a source to start. Each tool takes one move. Finish submits your run.'}</p>:<Tape log={[...s.log].reverse()}/>}
      </div>
      {!auto&&<button className="plain" onClick={()=>open(i,'model')}>Watch {selected.name} →</button>}</aside>
    </div>}
   </>}
 </div>
 <div className="under"><span>24 pairs · 48 scenarios</span><a href="#results">See results ↓</a><button className="plain" onClick={()=>open(i^1,mode==='intro'?'intro':'play')}>Try version {variant==='A'?'B':'A'} ↗</button></div>
 <Scores watch={watch}/>
 </>
}
