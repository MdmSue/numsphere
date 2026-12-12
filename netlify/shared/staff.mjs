import {configure,syncStatus} from './sync.mjs'
import {googleAction,googleStatus} from './google.mjs'
import {admin,verifyRequestOrigin} from '@netlify/identity'
import {randomBytes,randomUUID,createHash} from 'node:crypto'
const validId=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(id)
const digest=value=>createHash('sha256').update(value).digest('hex')
const name='__Host-numsphere'
const cookie=(v,age)=>name+'='+v+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+age
const reply=(data,status=200,session)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store',...(session?{'Set-Cookie':session}:{})}})
const noAssignment=()=>reply({error:'Sign-in verified. No staff access assigned. Check the admin role in Netlify Identity or ask your administrator to assign a class.'},403)
const deny=()=>reply({error:'Access denied. Sign in with an authorised account.'},403)
const read=(db,key)=>db.get(key,{type:'json'})
const emailOk=s=>typeof s==='string'&&s.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)
export function sameSite(req){
 try{verifyRequestOrigin(req);return true}catch{return false}
}
export async function classes(db){
 const records=new Map()
 for(const {id,name,group} of JSON.parse(process.env.NUMSPHERE_LECTURERS||'[]')){
  if(!validId(id))throw Error('Invalid directory')
  records.set(id,{id,name,group})
 }
 const {blobs}=await db.list({prefix:'classes/'})
 for(const r of await Promise.all(blobs.map(b=>read(db,b.key))))if(r)records.set(r.id,r)
 return [...records.values()]
}
async function identity(path,body,token){
 const base=globalThis.netlifyIdentityContext?.url||new URL('/.netlify/identity',process.env.URL).href
 const form=body instanceof URLSearchParams
 const res=await fetch(base.replace(/\/$/,'')+path,{
  method:body===undefined?'GET':token?'PUT':'POST',redirect:'error',
  headers:{'Content-Type':form?'application/x-www-form-urlencoded':'application/json',...(token?{Authorization:'Bearer '+token}:{})},
  body:form?body:JSON.stringify(body),signal:AbortSignal.timeout(10000)})
 if(res.status===429)throw new Error('rate limited')
 if(res.status>=500)throw new Error('Identity unavailable')
 if(!res.ok)return null
 return res.json().catch(()=>({}))
}
async function current(req,db){
 const raw=(req.headers.get('cookie')||'').split(/;\s*/).find(v=>v.startsWith(name+'='))?.slice(name.length+1)
 if(!raw||!/^[a-f0-9]{64}$/.test(raw))return null
 const key='sessions/'+digest(raw)
 const s=await read(db,key)
 if(!s||s.until<=Date.now()){if(s)await db.delete(key);return null}
 const user=await admin.getUser(s.id)
 if(!user.confirmedAt||user.email!==s.email||s.version!==await db.get('version/'+s.id))return null
 return {key,id:user.id,email:user.email,temporary:!!await db.get('temporary/'+user.id),isAdmin:user.roles?.includes('admin')===true}
}
export async function allowed(req,db,r){
 if(!sameSite(req))return false
 const user=await current(req,db)
 return !!user&&!user.temporary&&(user.isAdmin||r.owner===user.id)
}
async function findUser(email){
 for(let page=1;;page++){
  const users=await admin.listUsers({page,perPage:50})
  const found=users.find(u=>u.email?.toLowerCase()===email)
  if(found||users.length<50)return found
 }
}
export async function staff(req,db){
 if(req.method!=='POST'||!sameSite(req)||!req.headers.get('content-type')?.startsWith('application/json'))return reply({error:'Open the staff page directly in your browser and try again.'},403)
 const b=await req.json()
 const email=String(b.email||'').trim().toLowerCase()
 const password=typeof b.password==='string'?b.password:''
 if(b.action==='forgot'){
  if(emailOk(email))await identity('/recover',{email})
  return reply({ok:true})
 }
 if(b.action==='reset'||b.action==='invite'){
  const failed=()=>reply({error:'This link is invalid or expired. Request a new email.'},400)
  if(!b.token||typeof b.token!=='string'||password.length<12||password.length>128)return failed()
  const invite=b.action==='invite'
  const result=await identity('/verify',{type:invite?'signup':'recovery',token:b.token,...(invite?{password}:{})})
  if(!result?.access_token)return failed()
  const account=invite?await identity('/user',undefined,result.access_token):await identity('/user',{password},result.access_token)
  if(!account?.id)return failed()
  await db.set('version/'+account.id,randomUUID())
  await db.delete('temporary/'+account.id)
  return reply({ok:true},200,cookie('',0))
 }
 const roster=await classes(db)
 if(b.action==='login'){
  if(!emailOk(email)||!password||password.length>256)return deny()
  const result=await identity('/token',new URLSearchParams({grant_type:'password',username:email,password}))
  if(!result?.access_token)return reply({error:'Sign-in failed. Check your NumSphere email and password, or use Forgot password.'},401)
  const account=await identity('/user',undefined,result.access_token)
  if(!account?.id)return reply({error:'Netlify could not verify this session. Please try again.'},503)
  const u=await admin.getUser(account.id)
  if(!u.confirmedAt||!u.email)return reply({error:'Confirm your email using the Netlify invitation before signing in.'},403)
  if(!u.roles?.includes('admin')&&!roster.some(r=>r.owner===u.id&&!r.disabled))return noAssignment()
  const token=randomBytes(32).toString('hex')
  const version=await db.get('version/'+u.id)
  await db.setJSON('sessions/'+digest(token),{id:u.id,email:u.email,version,until:Date.now()+3600000})
  return reply({ok:true},200,cookie(token,3600))
 }
 const u=await current(req,db)
 if(b.action==='logout'){
  if(u)await db.delete(u.key)
  return reply({ok:true},200,cookie('',0))
 }
 if(!u)return reply({error:'Session unavailable. Allow cookies for this site and sign in again.'},403)
 if(!u.isAdmin&&!roster.some(r=>r.owner===u.id&&!r.disabled))return noAssignment()
 if(b.action==='changePassword'){
  if(typeof b.current!=='string'||!b.current||password===b.current||password.length<12||password.length>128)
   return reply({error:'Choose a different password of 12–128 characters.'},400)
  const proof=await identity('/token',new URLSearchParams({grant_type:'password',username:u.email,password:b.current}))
  if(!proof?.access_token)return reply({error:'Check your current password.'},400)
  const verified=await identity('/user',undefined,proof.access_token)
  if(verified?.id!==u.id)return deny()
  const updated=await identity('/user',{password},proof.access_token)
  if(updated?.id!==u.id)return reply({error:'Password update failed. Please retry.'},400)
  await db.set('version/'+u.id,randomUUID())
  await db.delete('temporary/'+u.id)
  return reply({ok:true},200,cookie('',0))
 }
 if(u.temporary)return b.action==='me'?reply({email:u.email,temporary:true,groups:[]}):deny()
 if(b.action?.startsWith('sync:'))return configure(db,u,b)
 if(b.action==='bookmark'||b.action==='template'){
  const master=b.action==='template'
  if(master&&!u.isAdmin)return deny()
  const link=String(b.link||'').trim()
  const match=link.match(/^https:\/\/docs\.google\.com\/spreadsheets\/(?:u\/\d+\/)?d\/([\w-]{10,160})(?:[/?#]|$)/)
  if(link&&!match)return reply({error:'Enter a Google Sheets link or leave the field blank to remove it.'},400)
  if(master){
   if(!match)return reply({error:'Enter the blank master sheet link.'},400)
   if(match[1]===(await syncStatus(db,u.id))?.sheet||match[1]===await db.get('bookmark/'+u.id))return reply({error:'Use a separate blank master.'},400)
   await db.set('settings/template',match[1])
   return reply({ok:true})
  }
  if(await syncStatus(db,u.id))return deny()
  if(match&&match[1]===await db.get('settings/template'))return reply({error:'Make a copy and paste the copy link.'},400)
  await db.delete('setup/'+u.id)
  if(match)await db.set('bookmark/'+u.id,match[1])
  else await db.delete('bookmark/'+u.id)
  return reply({ok:true})
 }
 if(b.action?.startsWith('google:')){
  if(b.action!=='google:disconnect')return deny()
  try{return reply(await googleAction(db,u,b))}
  catch(e){return reply({error:e.publicMessage||'Google connection failed. Check permissions and try again.'},400)}
 }
 if(b.action==='me'){
  const groups=roster.filter(r=>u.isAdmin||r.owner===u.id).map(r=>({id:r.id,name:r.name,group:r.group,...(u.isAdmin?{email:r.email}:{} )}))
  if(!u.isAdmin&&!groups.length)return noAssignment()
  return reply({email:u.email,role:u.isAdmin?'Admin':'Lecturer',groups,template:await db.get("settings/template"),sync:await syncStatus(db,u.id),bookmark:await db.get('bookmark/'+u.id),storage:await googleStatus(db,u.id)})
 }
 if(!u.isAdmin)return deny()
 const row=roster.find(r=>r.id===b.id)
 if(b.action==='unlink'&&row){
  await db.setJSON('classes/'+row.id,{id:row.id,name:row.name,group:row.group,disabled:true})
  return reply({ok:true})
 }
 if(b.action!=='assign'||!emailOk(email)||!['name','group'].every(k=>typeof b[k]==='string'&&b[k].trim()&&b[k].length<=90))return deny()
 if(b.id&&(!row||row.owner))return deny()
 const self=email===u.email.trim().toLowerCase()
 let account=self?u:await findUser(email)
 const created=!account
 if(created){
  if(password.length<12||password.length>128)return reply({error:'Enter a temporary password of 12–128 characters for a new lecturer.'},400)
  account=await admin.createUser({email,password})
  await db.set('temporary/'+account.id,'1')
 }
 if(!account.id||(!self&&account.roles?.includes('admin')))return reply({error:'Another admin must assign their own classes.'},400)
 const id=row?.id||randomUUID()
 await db.setJSON('classes/'+id,{id,group:b.group.trim(),name:b.name.trim(),owner:account.id,email})
 return reply({created})
}
