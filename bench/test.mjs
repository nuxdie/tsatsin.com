import assert from 'node:assert/strict'
import {tasks} from './tasks.mjs'
import {start,limit} from './world.mjs'
import {grade} from './verify.mjs'
import {solve} from './reference.mjs'
function trial(i,ids){
 const w=start(tasks[i])
 for(const id of ids) w.step(id)
 return grade(i,tasks[i],w.snapshot())
}
assert.equal(tasks.length,48)
let n=0
for(const [i,t] of tasks.entries()){
 const ids=solve(i,t)
 assert(trial(i,ids).pass, t.title+JSON.stringify(trial(i,ids)))
 assert(!trial(i,['finish']).pass)
 const reads=ids.filter(k=>k.startsWith('read:'))
 assert(trial(i,[...reads.reverse(),...ids.slice(reads.length)]).pass)
 assert(!trial(i,ids.slice(1)).pass)
 if(ids.length>reads.length+1) assert(!trial(i,ids.toSpliced(-2,1)).pass)
 const twin=tasks[i^1]
 assert.deepEqual(start(t).observe(),start(twin).observe())
 assert.equal(Object.keys(t.sources).filter(k=>t.sources[k]!==twin.sources[k]).length,1)
 assert(!trial(i,solve(i^1,twin)).pass,t.title)
 for(const [id] of t.actions){
  const one=trial(i,[...reads,id,'check','finish'])
  if(!one.pass) n++
 }
}
assert(!trial(2,['read:Draft','read:Approval','send:18:00','check','send:18:00','check','finish']).pass)
assert(!trial(0,['read:Calendar','read:Chat','read:Replies','send:16:30','draft:16:30','check','finish']).pass)
assert(!trial(0,['read:Calendar','read:Chat','read:Replies','draft:15:30','draft:16:30','check','finish']).pass)
assert(!trial(33,['read:Mail','read:Service','archive','archive','check','finish']).pass)
assert(trial(26+1,['read:Calendar','read:Invite','copy','accept','check','finish']).pass)
const w=start(tasks[0])
for(let i=0;i<limit;i++) w.step('check')
assert(w.ended)
assert.throws(()=>w.step('finish'))
assert(!trial(1,['read:Chat','read:Calendar','read:Replies','__proto__','finish']).pass)
console.log('48 solutions, reversed reads, incomplete runs and swapped twins checked.',n,'single-action failures.')
import {readFileSync} from 'node:fs'
const pilot=JSON.parse(readFileSync(new URL('./coffee-replay.json',import.meta.url)))
assert.equal(pilot.length,2)
for(const [i,ids] of pilot.entries()){
 assert(!trial(i,ids).pass)
 assert(ids.every(id=>Object.hasOwn(start(tasks[i]).observe().tools,id)))
}
for(const [i,location] of [[24,'here'],[25,'back']]){
 const both=['read:Morning','read:Evening',location,'first']
 assert(trial(i,[...both,'check','clear','check','finish']).pass,'Both shift entries can be verified together')
 assert(!trial(i,[...both,'clear','check','finish']).pass,'Verify the shifts before removing provisional availability')
}
