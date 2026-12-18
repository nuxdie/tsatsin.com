import {useState} from 'react'
import {tasks} from '../../../bench/tasks.mjs'
import {start} from '../../../bench/world.mjs'
import {grade} from '../../../bench/verify.mjs'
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

export function participantPrompt(i,ids){
  const w=start(tasks[i])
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
   <small>{models[0].date} · One attempt per scenario</small>
   <h2>Model results</h2>
   <table className="scores">
     <thead><tr><th scope="col">Model</th><th scope="col">Scenarios passed</th><th scope="col">Pairs passed</th><th scope="col">Average moves</th></tr></thead>
     <tbody>{models.map(m=><tr key={m.key}>
       <th scope="row">{m.name}</th>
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
    {cases.length?<table className="matrix">
     <thead><tr><th scope="col">Case</th>{models.map(m=><th key={m.key} scope="col">{m.name}</th>)}</tr></thead>
     <tbody>{cases.map(i=><tr key={i}>
      <th scope="row">{tasks[i].title}</th>
      {models.map(m=><td key={m.key}><div>{[i,i+1].map(n=>{
        const v=n%2?'B':'A',ok=m.pass[n]
        return <button key={v} className={ok?'win':'loss'} aria-label={'Replay '+m.name+' · '+tasks[i].title+' '+v+' · '+(ok?'Pass':'Fail')} onClick={()=>watch(n,m.key)}>{v} {ok?'✓':'×'}</button>
      })}</div></td>)}
     </tr>)}</tbody>
    </table>:<p>All models passed every scenario.</p>}
   </details>
   <details><summary>Run details</summary>
     <p>Each model played the same 48 public scenarios once, with up to 12 moves each. At every turn it received the task and its own history for that scenario, then chose one tool. The simulator returned the result. The answer key stayed with the scorer.</p>
     <p>The models used high reasoning effort and each app’s default sampling settings. The apps add their own instructions, so these results describe this setup. One run can’t establish a reliable ranking.</p>
     {models.map(m=><p key={m.key}>{m.app} · <code>{m.model}</code></p>)}
     <p>The Qwen3 1.7B demo covers only the two coffee scenarios and uses a different prompt. It’s separate from the table.</p>
     <a href="https://github.com/nuxdie/tsatsin.com/blob/main/bench/results.json">View the recorded moves on GitHub ↗</a>
   </details>
 </section>
}
