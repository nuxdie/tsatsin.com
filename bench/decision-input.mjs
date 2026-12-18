export function question(prompt,log){
 const {tools,...initial}=prompt
 return {
  state:JSON.stringify({...initial,remaining:prompt.remaining-log.length,history:log.map(({id,result})=>({id,result}))}),
  questions:{next:{type:'choice',instructions:'Which tool should the assistant call next to complete this simulation under the given rules and policy?',criteria:tools}}
 }
}
