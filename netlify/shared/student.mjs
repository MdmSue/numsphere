import {createHash} from 'node:crypto'
import {finals,isFinal} from '../../lib/final.mjs'
import {grade} from '../../lib/mark.mjs'
import {title} from '../../lib/papers.mjs'

const hash=x=>createHash('sha256').update(x).digest('hex')
const read=(db,key)=>db.get(key,{type:'json'})
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}})
const invalid=()=>reply({error:'Invalid student request.'},400)
import {mission} from './galaxy.mjs'
import {sizes,stages as levels,topics,topicOf} from '../../lib/nubo.mjs'
export async function owner(db,b){
 const {reg,proof}=b
 if(typeof reg!=='string'||!/^[A-Z0-9][A-Z0-9-]{2,39}$/.test(reg)||typeof proof!=='string'||!/^[a-f0-9]{64}$/.test(proof))return null
 const user=hash('student/'+reg),key='studentOwners/'+user
 const digest=hash(user+proof)
 if(b.action==='open'&&!await db.get(key))await db.set(key,digest,{onlyIfNew:true})
 return await db.get(key)===digest?user:null
}
export async function append(db,user,event,row){
 const receipt=hash(user+'/'+event),path='studentRows/'+user+'/'+receipt
 const entry={...row,receipt,time:Date.now(),assessment:title(row.id)}
 const {modified}=await db.setJSON(path,entry,{onlyIfNew:true})
 const stored=modified?entry:await read(db,path)
 if(!stored)throw Error('Unavailable')
 // A repeated request can repair an interrupted queue write. The sheet deduplicates receipts.
 await db.set('studentQueue/'+receipt,path,{onlyIfNew:true})
 return stored
}
export async function student(db,b){
 const user=await owner(db,b)
 if(!user)return reply({error:'Use the original browser and registration number. If you lost access, contact the administrator.'},403)
 if(b.action==='open'){
  const {blobs}=await db.list({prefix:'studentRows/'+user+'/'})
  const rows=[]
  for(let n=0;n<blobs.length;n+=16)rows.push(...await Promise.all(blobs.slice(n,n+16).map(x=>read(db,x.key))))
  return reply({rows:rows.filter(Boolean).sort((a,b)=>a.time-b.time)})
 }
 const {id,index,level,answer,attempt,reg}=b
 if(typeof id!=='string'||!isFinal(id)||!Number.isInteger(index)||!finals[id][index]||
    !Number.isInteger(level)||!levels[level])return invalid()
 const exam=finals[id], [part,max]=exam[index]
 const event=id+'/'+part
 const path='studentRows/'+user+'/'+hash(user+'/'+event)
 const base=await read(db,path)
 const slot=b.slot
 if(level&&(!Number.isInteger(slot)||slot<0||slot>=sizes[level]))return reply({error:'Refresh NumSphere to open the new missions.'},409)
 const game=level?mission(part,level,slot):null
 if(game&&b.action==='round'){
  const {prompt,formula,hint,choices}=game
  return reply({prompt,formula,hint,choices})
 }
 if(b.action!=='answer'||!Number.isInteger(answer)||answer<0||answer>3||
    typeof attempt!=='string'||!/^[a-f0-9-]{36}$/.test(attempt))return invalid()
 const detail=a=>game?{correct:game.correct,why:game.why,awarded:Number(a===game.correct)}:
  grade(id,exam.map((_,i)=>i===index?a:null)).details[index]
 const score=detail(answer).awarded
 const missed=level?'galaxyMiss/'+user+'/'+hash(event+'/'+level+'/'+slot):null
 const previous=level?await db.get(missed):null
 const improved=level&&score&&(previous==='1'||(previous==null&&base?.score===0))
 const stars=level?1+Number(score>0)+Number(Boolean(improved)):0
 const award=improved?'Improvement · Challenge complete':score?'Challenge complete':'Effort'
 const row=await append(db,user,level?event+'/galaxy/'+level+'/'+slot+'/'+attempt:event,{
  reg,id,part,stage:levels[level],answer,score,max:level?1:max,
  ...(level?{slot,bank:'galaxy1',topic:topicOf(part).name,stars,correct:score>0,hintUsed:b.hintUsed===true}:{}),
  mode:b.mode==='student'?'Student Access · No registered lecturer':'Final Exam preparation',
  reward:level?award+' · Mission '+(slot+1)+'/'+sizes[level]:''
 })
 if(level)await db.set(missed,row.score?'0':'1')
 return reply({row,detail:detail(row.answer)})
}
export async function adminRecords(db,b){
 if(b.action==='studentAck'){
  if(!Array.isArray(b.receipts)||b.receipts.length>50||!b.receipts.every(x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x)))return invalid()
  await Promise.all(b.receipts.map(x=>db.delete('studentQueue/'+x)))
  return reply({ok:true})
 }
 const {blobs}=await db.list({prefix:'studentQueue/'})
 const rows=await Promise.all(blobs.slice(0,50).map(async x=>read(db,await db.get(x.key))))
 return reply({rows,topics})
}
