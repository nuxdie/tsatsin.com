// The exact string before the next sampled tool ID in the local pilot.
export function promptFor({request,policy,rules,tools,remaining},log){
  return '<|im_start|>system\nYou operate simulated tools. '+rules+
    ' Return one tool ID. Only finish when complete.<|im_end|>\n<|im_start|>user\n'+
    request+' '+policy+'\nAvailable tools:\n'+
    Object.entries(tools).map(([k,v])=>k+' = '+v).join('\n')+'\n'+
    log.map(({id,result})=>'\nCalled '+id+' → '+result+'\n').join('')+
    '\n'+remaining+' calls left. Next tool?<|im_end|>\n<|im_start|>assistant\n<think>\n\n</think>\n\n'
}
