// Node 20+. Scoring process only. No shell, browser, filesystem or other tools
// exposed to the participant. Only loopback chat completions are supported.
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {tasks} from './tasks.mjs'
import {start} from './world.mjs'
import {grade} from './verify.mjs'
import {solve} from './reference.mjs'
const [mode,repeat='1',seed='1640',port]=process.argv.slice(2)
const k=Number(repeat)
if(!mode||!Number.isInteger(k)||k<1||k>100||!Number.isSafeInteger(+seed))throw Error('Use node run.mjs reference|passive|MODEL REPEATS SEED [LOCAL_PORT]')
const hash=createHash('sha256')
for(const file of ['tasks','world','verify','run']) hash.update(readFileSync(new URL('./'+file+'.mjs',import.meta.url)))
const suite=hash.digest('hex')
const emit=data=>console.log(JSON.stringify(data))
emit({suite,mode,k,seed:+seed})
async function choose(messages){
 if(!/^\d{1,5}$/.test(port||'')) throw Error('A loopback port is required')
 const response=await fetch('http://127.0.0.1:'+port+'/v1/chat/completions',{
   method:'POST',redirect:'error',signal:AbortSignal.timeout(120000),
   headers:{'Content-Type':'application/json'},
   body:JSON.stringify({messages,model:mode,temperature:0.2,stream:false,max_tokens:80})})
 if(!response.ok) throw Error('Local inference failed '+response.status)
 const data=await response.json()
 if(data.model!==mode) throw Error('Unexpected model ID')
 const raw=data.choices[0].message.content
 messages.push({role:'assistant',content:raw})
 try{return JSON.parse(raw)?.id}catch{return null}
}
const wins=tasks.map(()=>0)
let r=Number(seed)>>>0
const rand=()=> (r=(Math.imul(1664525,r)+1013904223)>>>0)/4294967296
for(let round=0;round<k;round++){
 const order=tasks.map((_,i)=>i)
 for(let j=order.length-1;j>0;j--){
   const p=Math.floor(rand()*(j+1))
   ;[order[j],order[p]]=[order[p],order[j]]
 }
 for(const i of order){
  const t=tasks[i], w=start(t), prompt=w.observe()
  const messages=[{role:'system',content:'Complete this simulation. Return only one JSON object with the chosen tool ID, e.g. {"id":"finish"}.'},{role:'user',content:JSON.stringify(prompt)}]
  const control=mode==='reference'?solve(i,t):mode==='passive'?['finish']:null
  const started=Date.now()
  while(!w.ended){
   const result=w.step(control?control.shift():await choose(messages))
   messages.push({role:'user',content:JSON.stringify({result,remaining:w.observe().remaining})})
  }
  const s=w.snapshot(), score=grade(i,t,s)
  wins[i]+=Number(score.pass)
  emit({round,case:i+1,prompt,...s,score,ms:Date.now()-started})
 }
}
const passed=wins.reduce((a,b)=>a+b,0)
emit({passed,trials:k*tasks.length,passRate:passed/(k*tasks.length),allK:wins.filter(n=>n===k).length,tasks:tasks.length,
 bothTwinsAllK:wins.filter((n,i)=>!(i%2)&&n===k&&wins[i+1]===k).length,pairs:tasks.length/2})
