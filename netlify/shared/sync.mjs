import {createHash,randomBytes} from 'node:crypto'
import {admin} from '@netlify/identity'
import {title} from '../../lib/papers.mjs'

const digest=value=>createHash('sha256').update(value).digest('hex')
const read=(db,key)=>db.get(key,{type:'json'})
const valid=value=>typeof value==='string'&&/^[a-zA-Z0-9_-]{10,160}$/.test(value)
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
const denied=()=>reply({error:'Reconnect from your NumSphere staff account.'},403)
export async function syncStatus(db,id){
 const data=await read(db,'sync/'+id)
 if(!data)return null
 const {sheet,folder,move}=data
 return {sheet,folder,move,last:await db.get('last-sync/'+id)}
}
export async function configure(db,u,b){
 const setup='setup/'+u.id
 if(b.action==='sync:stop'){
  await db.delete(setup)
  await db.delete('sync/'+u.id)
  return reply({ok:true})
 }
 if(b.action!=='sync:prepare'||await db.get('sync/'+u.id))return denied()
 if(await db.get('google/'+u.id))return reply({error:'Disconnect the old Google integration first.'},400)
 const sheet=await db.get('bookmark/'+u.id)
 if(!valid(sheet)||sheet===await db.get("settings/template"))return reply({error:'Save your private Google Sheet link first.'},400)
 const secret=randomBytes(32).toString('hex')
 await db.setJSON(setup,{hash:digest(secret),expires:Date.now()+900000,sheet,move:b.move===true,email:u.email})
 return reply({id:u.id,secret,sheet})
}
export async function sync(req,db){
 if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return denied()
 const b=await req.json()
 if(!valid(b.id)||!valid(b.sheet)||!valid(b.token))return denied()
 const key='sync/'+b.id
 if(b.action==='pair'){
  const pending=await read(db,'setup/'+b.id)
  if(!pending||pending.hash!==digest(b.token)||pending.expires<Date.now()||pending.sheet!==b.sheet||!valid(b.folder))return denied()
  const claim=await db.set('claimed/'+pending.hash,'1',{onlyIfNew:true})
  if(!claim.modified)return denied()
  const token=randomBytes(32).toString('hex')
  await db.setJSON(key,{sheet:b.sheet,folder:b.folder,hash:digest(token),move:pending.move,email:pending.email})
  await db.delete('setup/'+b.id)
  await db.delete('last-sync/'+b.id)
  return reply({token})
 }
 const config=await read(db,key)
 if(!config||config.hash!==digest(b.token)||config.sheet!==b.sheet||config.folder!==b.folder)return denied()
 const prefix='pending/'+b.id+'/'
 if(b.action==='list'){
  const {blobs}=await db.list({prefix})
  const items=blobs.slice(0,20).map(({key})=>key.slice(prefix.length))
  await db.set('last-sync/'+b.id,new Date().toISOString())
  return reply({items})
 }
 if(!['get','confirm'].includes(b.action)||!/^[-a-zA-Z0-9_]{1,64}\/[a-f0-9]{36}$/.test(b.item))return denied()
 const queueKey=prefix+b.item
 if(!await db.get(queueKey))return reply({skip:true})
 const [classId,receipt]=b.item.split('/')
 const r=await read(db,'classes/'+classId)
 if(!r||r.disabled||r.owner!==b.id){
  await db.delete(queueKey)
  return reply({skip:true})
 }
 const user=await admin.getUser(b.id)
 if(!user.confirmedAt||user.email!==config.email||await db.get('temporary/'+b.id))return denied()
 const path='inbox/'+b.item
 const entry=await read(db,path)
 if(!entry||entry.receipt!==receipt||entry.syncOwner!==b.id)return denied()
 if(entry.synced||entry.syncSheet!==config.sheet){
  await db.delete(queueKey)
  return reply({skip:true})
 }
 return deliver(db,b,entry,path,queueKey,receipt,r.group,config)
}
export async function deliver(db,b,entry,path,queueKey,receipt,group,config){
 const hashes=entry.files.map(f=>digest(Buffer.from(f.data,'base64')))
 if(b.action==='get')return reply({receipt,group,assessment:title(entry.id),id:entry.id,time:new Date(entry.time).toISOString(),name:entry.name,reg:entry.reg,answers:entry.answers.map(i=>i===null?'Unanswered':'ABCD'[i]),score:entry.score,files:entry.files.map((f,i)=>({...f,hash:hashes[i]}))})
 if(!Array.isArray(b.files)||b.files.length!==hashes.length||!hashes.every((h,i)=>valid(b.files[i]?.id)&&b.files[i].hash===h))return denied()
 const {time,score,id}=entry
 entry.driveFiles=b.files.map((f,i)=>({id:f.id,ext:entry.files[i].ext}))
 entry.synced=config.sheet
 if(config.move&&entry.move)entry.files=[]
 await db.setJSON(path,entry,{metadata:{time,score,id,receipt,files:hashes.length}})
 await db.delete(queueKey)
 return reply({ok:true})
}
