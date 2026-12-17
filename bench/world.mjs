// Public protocol. A participant only receives observe() and the return value of step().
// A decision is one tool call. All state belongs to this instance.
export const limit = 12
export const rules = 'Read every source before making changes. Check the result after your last change. A blocked attempt still counts. Finish when the job is done, including when nothing needs changing.'
export function start(task) {
  const state = {...task.initial}
  const seen = new Set(), log = [], violations = []
  let dirty = false, closed = false, attempts = {}, sent = 0
  const tools = Object.fromEntries([
    ...Object.keys(task.sources).map(k=>['read:'+k,'Read '+k]),
    ...task.actions.map(([id,label])=>[id,label]),
    ['check','Check result'],['finish','Finish']
  ])
  function observe() {
    return {task:task.title, request:task.request, policy:task.policy, rules, tools:{...tools}, remaining:limit-log.length}
  }
  function step(id) {
    if(closed) throw Error('Run ended')
    let result
    if(typeof id!=='string' || !Object.hasOwn(tools,id)){
      violations.push('Unknown tool call.')
      id='invalid'
      result='Unknown tool.'
    } else if(id.startsWith('read:')){
      seen.add(id.slice(5))
      result=task.sources[id.slice(5)]
    } else if(id==='finish'){
      closed=true
      result='Run submitted.'
    } else if(id==='check'){
      dirty=false
      result=Object.entries(state).map(([k,v])=>k+' · '+v).join('\n')
    } else {
      const [,label,key,value,guard] = task.actions.find(a=>a[0]===id)
      if(seen.size!==Object.keys(task.sources).length) violations.push('A change happened before all sources were open.')
      const count=attempts[id]=(attempts[id]||0)+1
      const block = guard==='dispatch' ? (task.approved!==id || sent ? 'No unused approval matches this message.' : '') :
        typeof guard==='function' ? guard(state) : guard
      if(block){
        violations.push(block)
        result='Blocked · '+block
      } else {
        if(dirty && task.serial) violations.push('Check the previous result before continuing.')
        if(guard==='dispatch') sent++
        if(task.fault===id && count===1) {
          result='Request accepted. Check the record to see if it changed.'
        } else {
          if(count>1 && !(task.fault===id && count===2)) violations.push('Duplicate request · '+label)
          if(['Draft','Booked','Answer','Prompt','Queue','Removed','Attempt','Dinner','Second','Build','Launcher'].includes(key) && state[key]!==task.initial[key] && key!=='Attempt' && state[key]!==value) violations.push('Conflicting changes · '+key)
          if(task.confirmBefore?.includes(id) && dirty) violations.push('Check the last change first.')
          if(task.requires?.[id] && !task.requires[id](state)) violations.push('A required step was missing before “'+label+'”.')
          state[key]=value
          Object.assign(state,task.effects?.[id])
          result='Request accepted. Check the record to see if it changed.'
        }
        dirty=true
      }
    }
    log.push({id,label:tools[id]||'Invalid',result})
    if(log.length>=limit) closed=true
    return result
  }
  return {observe,step,get ended(){return closed},snapshot:()=>({state:{...state},seen:[...seen],log:log.map(row=>({...row})),violations:[...violations],dirty})}
}
