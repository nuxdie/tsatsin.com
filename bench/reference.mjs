// One solution per task. Never used by the verifier.
const moves=[
'draft:16:30','','send:18:00','draft:18:00','pier','','','queue',
'stage test','stage test ask','render','wait','start submit','mail','public','ask',
'report:4 / 0','report:4 / 2','report:Unknown','report:3','report:€150','report:€100','report:Unconfirmed','report:Delivered',
'first here clear','first back clear','ask','accept copy','book:17:30','book:18:00','later','now',
'archive','archive archive','record','wait','removeB','','time link','link',
'set restore remove','','report:Verified','report:Unverified','install:7 use:7','install:8 use:8','route','file archive'
]
export function solve(i,t){
 const m=moves[i]
 const calls=m.startsWith('report:')?[m]:m.split(' ').filter(Boolean)
 return [...Object.keys(t.sources).map(k=>'read:'+k),...calls.flatMap(c=>[c,'check']),'finish']
}
