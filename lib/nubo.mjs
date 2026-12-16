// Only approved percentages belong here. null disables the corresponding badge.
export const topics=[
 {name:'Limits',chapter:'q1-limits',mastery:null},
 {name:'Differentiation',chapter:'q2-differentiation',mastery:null},
 {name:'Integration',chapter:'q3-integration',mastery:null},
 {name:'Power Series',chapter:'q4-series',mastery:null}
]
export const stages=['Diagnosis','Warm-up','Practice','Final Challenge']
export const topicOf=part=>topics[Number(part?.[0])-1]
export const stars=r=>r.stars??(r.reward?1+Number(r.score>0)+Number(r.reward.includes('Improvement')):0)
export function progress(rows,id,topic){
 const attempts=rows.filter(r=>r.id===id&&topicOf(r.part)===topic&&stages.indexOf(r.stage)>0)
 const correct=attempts.filter(r=>r.score>0).length
 const last=new Map()
 for(const r of attempts)if(r.stage===stages[3]&&(!last.has(r.part)||last.get(r.part).time<=r.time))last.set(r.part,r)
 const mastered=Number.isFinite(topic.mastery)&&last.size>0&&
  [...last.values()].filter(r=>r.score>0).length*100>=topic.mastery*last.size
 return {attempts,correct,mastered,stars:attempts.reduce((s,r)=>s+stars(r),0)}
}

export const sizes=[0,3,3,2]
