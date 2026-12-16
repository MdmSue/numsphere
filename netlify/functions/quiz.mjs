import {practiceId,append} from '../shared/student.mjs'
import {isTest} from '../../lib/tests.mjs'
import {isFinal} from '../../lib/final.mjs'
import {exportWork} from '../shared/google.mjs'
import {classes,allowed} from '../shared/staff.mjs'
import {getStore} from '@netlify/blobs'
import {randomUUID,randomBytes,createHmac} from 'node:crypto'
import {grade} from '../../lib/mark.mjs'
import {papers} from '../../lib/papers.mjs'

const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
const fail=(msg,status=400)=>json({error:msg},status)
const valid=(s,max)=>typeof s==='string'&&s.trim()&&s.length<=max
function checkFiles(files){
 if(!Array.isArray(files)||files.length>4)return false
 let total=0
 return files.every(f=>{
  if(!f||typeof f.data!=='string'||!f.data.length||f.data.length>4800000)return false
  const bytes=Buffer.from(f.data,'base64')
  total+=bytes.length
  const header={pdf:'255044462d',png:'89504e470d0a1a0a',jpg:'ffd8ff'}[f.ext]
  return typeof header==='string'&&bytes.toString('hex',0,8).startsWith(header)&&total<=3500000
 })
}
export async function handle(req,store){
 const db=store()
 const directory=await db.get('registry/current',{type:'json'})
 const roster=(directory??await classes(db)).filter(r=>!r.disabled&&r.owner)
 if(req.method==='GET'){
  const lecturers=new Map()
  return json(roster.map(({id,name,group,owner})=>{
   if(!lecturers.has(owner))lecturers.set(owner,id)
   return {id,name,group,lecturer:lecturers.get(owner)}
  }))
 }
 if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return fail('Invalid request',400)
 const body=await req.json()
 const r=roster.find(x=>x.id===body.classId)
 if(body.action==='list'||body.action==='read'||body.action==='results'){
  if(directory||!r||!await allowed(req,db,r))return fail('Please sign in with an authorised account.',403)
  const prefix='inbox/'+r.id+'/'
  if(body.action==='results'){
   if(!Array.isArray(body.ids)||body.ids.length>10||body.ids.some(id=>typeof id!=='string'||!/^[a-f0-9]{36}$/.test(id)))return fail('Invalid selection')
   const records=[]
   for(const id of body.ids){
    const data=await db.get(prefix+id,{type:'json'})
    if(!data)return fail('Submission missing. Refresh and retry.',404)
    const {receipt,name,reg,time,answers,score}=data
    records.push({receipt,name,reg,time,answers,score,id:data.id,group:r.group})
   }
   return json(records)
  }
  if(body.action==='read'){
   if(!/^[a-f0-9-]{36}$/.test(body.receipt))return fail('Invalid receipt')
   const entry=await db.get(prefix+body.receipt,{type:'json'})
   return entry?json(entry):fail('Not found',404)
  }
  const {blobs}=await db.list({prefix})
  const rows=[]
  for(let i=0;i<blobs.length;i+=10){
   const batch=await Promise.all(blobs.slice(i,i+10).map(({key})=>db.getMetadata(key)))
   rows.push(...batch.filter(Boolean).map(item=>item.metadata))
  }
  return json(rows.sort((a,b)=>b.time-a.time))
 }
 if(body.action!=='submit'||!Object.hasOwn(papers,body.id)||!checkFiles(body.files))return fail('Check the set and attachments (3.5 MB total).')
 const test=isTest(body.id),final=isFinal(body.id)||test
 if(final&&body.classId&&!directory)return fail('Test and Final Exam submissions require a registered Google Sheets class.',403)
 let result
 try{result=grade(body.id,body.answers)}
 catch{return fail(final?'Select at least one answer.':'Complete all quiz questions.')}
 const registered=body.classId!==''
 const access=body.access===true
 const user=access?practiceId(body.reg):null
 if(access&&(!user||registered||body.files.length||typeof body.attempt!=='string'||!/^[a-f0-9-]{36}$/.test(body.attempt)))return fail('Check your registration number and reopen Student Access.',403)
 if(registered){
  if(!r)return fail('This class is no longer available. Please select an active class.',403)
  if(!valid(body.name,90)||!valid(body.reg,40)||!/^[a-zA-Z0-9 -]+$/.test(body.reg))return fail('Check your name and registration number.')
 }else if(!access&&(body.files.length||!valid(body.guest,64)))return fail('Uploads require a registered class.',403)
 let salt=await db.get('activity-key')
 if(!salt){
  await db.set('activity-key',randomBytes(32).toString('hex'),{onlyIfNew:true})
  salt=await db.get('activity-key')
 }
 if(!salt)throw Error('Store unavailable')
 const token=value=>createHmac('sha256',salt).update(value).digest('hex')
 const student=token((registered||access)?'student:'+body.reg.toUpperCase().replaceAll(' ',''):'guest:'+body.guest)
 if(access){
  const stored=await append(db,user,body.id+'/'+body.attempt,{
   id:body.id,reg:body.reg,mode:'Student Access · No registered lecturer',stage:'Assessment',
   answers:body.answers,score:result.score,max:final?100:10
  })
  if(JSON.stringify(stored.answers)!==JSON.stringify(body.answers))return fail('Already submitted. Start a new attempt.',409)
 }
 let receipt
 if(registered){
  if(!/^[a-f0-9-]{36}$/.test(body.attempt))return fail('Invalid attempt')
  receipt=token(student+body.id+body.attempt).slice(0,36)
  const row={receipt,time:Date.now(),score:result.score,id:body.id,files:body.files.length}
  const key='inbox/'+r.id+'/'+receipt
  const entry={...row,name:body.name,reg:body.reg,answers:body.answers,files:body.files}
  const storage=!directory&&await db.get('google/'+r.owner,{type:'json'})
  if(storage&&!await db.get(key,{type:'json'})){
   try{
    entry.driveFiles=await exportWork(db,storage,r,entry)
    entry.files=[]
   }catch{
    return fail('Google storage could not confirm submission. Keep your PDF, contact your lecturer and retry.',503)
   }
  }
  const sync=!directory&&await db.get('sync/'+r.owner,{type:'json'})
  if(sync&&!storage){entry.syncOwner=r.owner;entry.syncSheet=sync.sheet;entry.move=sync.move}
  if(directory){
   entry.registry=r.route
   entry.group=r.group
  }
  const saved=await db.setJSON(key,entry,{metadata:row,onlyIfNew:true})
  let queued=entry
  if(!saved.modified){
   const previous=await db.get(key,{type:'json'})
   queued=previous
   if(!previous||JSON.stringify(previous.answers)!==JSON.stringify(body.answers))return fail('Already submitted. Check with your lecturer.',409)
  }
  if(directory&&queued.registry===r.route&&!queued.synced)await db.set((test?'testQueue/':final?'finalQueue/':'registryQueue/')+r.id+'/'+receipt,'1')
  if(queued.syncOwner===r.owner&&!queued.synced)await db.set('pending/'+r.owner+'/'+r.id+'/'+receipt,'1')
 }
 await db.set((test?'accepted/test/':final?'accepted/final/':'accepted/quiz/')+student,'1')
 return json({...result,receipt})
}
export default async req=>{
 try{return await handle(req,()=>getStore({name:'numsphere-dbm30243-activity',consistency:'strong'}))}
 catch{return fail('Submission service unavailable. Keep your draft and retry.',503)}
}
