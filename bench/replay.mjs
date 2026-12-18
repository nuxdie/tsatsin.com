import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {tasks} from './tasks.mjs'
import {start,limit} from './world.mjs'
import {grade} from './verify.mjs'

const read=name=>readFileSync(new URL('./'+name,import.meta.url))
const data=JSON.parse(read('results.json'))
const hash=createHash('sha256')
for(const part of ['tasks','world','verify','run']) hash.update(read(part+'.mjs'))
assert.equal(hash.digest('hex'),data.suite,'Wrong benchmark version')
assert(data.models.length>0)
const rows=data.models.map(({model,traces})=>{
  assert.equal(traces.length,tasks.length)
  let pairs=0,passed=0,moves=0,first=false
  const misses=[]
  for(const [i,t] of tasks.entries()){
    const ids=traces[i],w=start(t)
    assert(ids.length>0 && ids.length<=limit)
    for(const id of ids){
      assert(id==='invalid'||Object.hasOwn(w.observe().tools,id))
      w.step(id)
    }
    assert(w.ended,'Incomplete run')
    const score=grade(i,t,w.snapshot())
    if(!(i%2))first=score.pass
    else if(first&&score.pass)pairs++
    if(score.pass)passed++
    else misses.push((1+(i>>1))+(i%2?'B':'A'))
    moves+=ids.length
  }
  return {model,passed,pairs,moves,average:(moves/tasks.length).toFixed(2),misses:misses.join(' ')}
})
console.table(rows)
