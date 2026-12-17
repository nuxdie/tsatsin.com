import {getLlama,LlamaCompletion} from 'node-llama-cpp'
import {start} from './world.mjs'
import {tasks} from './tasks.mjs'
import {promptFor} from './prompt.mjs'
import fs from 'node:fs'
const llama = await getLlama({gpu:false})
const model=await llama.loadModel({modelPath:process.argv[2]})
const logs=[]
for(const task of tasks.slice(0,2)){
  const w=start(task)
  const ctx=await model.createContext({contextSize:4096,threads:2})
  const session=new LlamaCompletion({contextSequence:ctx.getSequence()})
  const {tools}=w.observe()
  const grammar=await llama.createGrammar({grammar:'root ::= '+Object.keys(tools).map(k=>JSON.stringify(k)).join(' | ')})
  while(!w.ended){
    const text=promptFor(w.observe(),w.snapshot().log)
    const id=await session.generateCompletion(text,{grammar,temperature:0,seed:1640,maxTokens:30})
    const obs=w.step(id)
    console.log(id,obs)
  }
  logs.push(w.snapshot().log.map(x=>x.id))
  await ctx.dispose()
  fs.writeFileSync('pilot-output.json',JSON.stringify(logs))
}
await model.dispose()
