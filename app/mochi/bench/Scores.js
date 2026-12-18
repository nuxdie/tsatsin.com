import {useState} from 'react'
import {tasks} from '../../../bench/tasks.mjs'
import {start} from '../../../bench/world.mjs'
import {grade} from '../../../bench/verify.mjs'
import {question} from '../../../bench/decision-input.mjs'
import runs from '../../../bench/results.json'

export const models=runs.models.map(row=>{
  const pass=tasks.map((t,i)=>{
    const w=start(t)
    for(const id of row.traces[i])w.step(id)
    return w.ended && grade(i,t,w.snapshot()).pass
  })
  const wins=pass.filter(Boolean).length
  const pairs=pass.filter((ok,i)=>i%2===0&&ok&&pass[i+1]).length
  const moves=row.traces.reduce((s,x)=>s+x.length,0)
  return {...row,pass,wins,pairs,moves}
}).sort((a,b)=>b.wins-a.wins||b.pairs-a.pairs)

export function participantPrompt(i,model,ids){
  const w=start(tasks[i])
  if(model.kind==='choice'){
    const initial=w.observe()
    for(const id of ids)w.step(id)
    const data=question(initial,w.snapshot().log)
    if(model.key==='gemdecision')return JSON.stringify({model:model.model,input:data.state,questions:data.questions},null,2)
    return JSON.stringify({model:model.model,...data},null,2)
  }
  const messages=[{role:'user',content:JSON.stringify(w.observe())}]
  for(const id of ids){
    if(id==='invalid')return null
    const result=w.step(id)
    messages.push({role:'assistant',content:JSON.stringify({id})},{role:'user',content:JSON.stringify({result,remaining:w.observe().remaining})})
  }
  return runs.prefix+JSON.stringify(messages)
}

export default function Scores({watch}){
 const [failed,filter]=useState(false)
 const count=tasks.length
 const cases=tasks.map((t,i)=>i).filter(i=>!(i%2)&&(!failed||models.some(m=>!m.pass[i]||!m.pass[i+1])))
 return <section id="results" className="board">
   <small>{[...new Set(models.map(m=>m.date))].sort().join(' · ')} · One attempt per scenario</small>
   <h2>Model results</h2>
   <table className="scores">
     <thead><tr><th scope="col">Model</th><th scope="col">Scenarios passed</th><th scope="col">Pairs passed</th><th scope="col">Average moves</th></tr></thead>
     <tbody>{models.map(m=><tr key={m.key}>
       <th scope="row">{m.name}<span className="family">{m.kind==='choice'?'Decision models':'Chat models'}</span></th>
       <td><div className="ratio"><b>{m.wins} / {count}</b> <span>{(100*m.wins/count).toFixed(1)}%</span></div>
        <div className="track"><div style={{width:100*m.wins/count+'%'}}/></div></td>
       <td>{m.pairs} / {count/2}</td><td>{(m.moves/count).toFixed(2)}</td>
     </tr>)}</tbody>
   </table>
   <p>A pair counts only if the model passes both versions. Moves include reading, checking and finishing.</p>
   <details className="allCases">
    <summary>Compare all 48 scenarios</summary>
    <p>Select a tick or cross to replay that scenario.</p>
    <label><input type="checkbox" checked={failed} onChange={e=>filter(e.target.checked)}/> Only pairs with a failure</label>
    {cases.length?['chat','choice'].flatMap(kind=>{
      const members=models.filter(m=>(m.kind||'chat')===kind)
      return Array.from({length:Math.ceil(members.length/3)},(_,n)=>{
      const group=members.slice(n*3,n*3+3)
      return <table className="matrix" key={kind+n}>
     <caption>{kind==='chat'?'Chat models':'Decision models'}</caption>
     <thead><tr><th scope="col">Case</th>{group.map(m=><th key={m.key} scope="col">{m.name}</th>)}</tr></thead>
     <tbody>{cases.map(i=><tr key={i}>
      <th scope="row">{tasks[i].title}</th>
      {group.map(m=><td key={m.key}><div>{[i,i+1].map(n=>{
        const v=n%2?'B':'A',ok=m.pass[n]
        return <button key={v} className={ok?'win':'loss'} aria-label={'Replay '+m.name+' · '+tasks[i].title+' '+v+' · '+(ok?'Pass':'Fail')} onClick={()=>watch(n,m.key)}>{v} {ok?'✓':'×'}</button>
      })}</div></td>)}
     </tr>)}</tbody>
    </table>})}):<p>All models passed every scenario.</p>}
   </details>
   <details><summary>Run details</summary>
     <p>All models face the same 48 scenarios and the same five checks. Each starts with the task, rules and available tools. After each move, the simulator adds the tool result to that model’s history. Each model gets one attempt and up to 12 moves per scenario.</p>
     <p>Chat models return a tool ID in JSON. Each app uses high reasoning effort and its default sampling settings. Decision models pick directly from a list of tool IDs and descriptions. They get the same information in a multiple-choice format. The answer key stays with the scorer.</p>
     <p>The apps and input formats differ. One run can’t establish a reliable ranking.</p>
     {models.map(m=><p key={m.key}>{m.app} · <code>{m.model}</code></p>)}
     <p>The Qwen3 1.7B demo covers only the two coffee scenarios and uses a different prompt. It’s separate from the table.</p>
     <a href="https://github.com/nuxdie/tsatsin.com/blob/main/bench/results.json">View the recorded moves on GitHub ↗</a>
   </details>
 </section>
}
