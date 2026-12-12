import {randomBytes,createHash,createCipheriv,createDecipheriv} from 'node:crypto'
import {title} from '../../lib/papers.mjs'
const read=(db,key)=>db.get(key,{type:'json'})
const scope='https://www.googleapis.com/auth/drive.file'
const drive='https://www.googleapis.com/drive/v3/files'
const sheets='https://sheets.googleapis.com/v4/spreadsheets/'
const tab='NumSphere_Results'
const header=['Receipt','Submitted (UTC)','Class','Assessment','Student','Registration','Q1','Q2','Q3','Score','Maximum','File 1','File 2','File 3','File 4']
const random=()=>randomBytes(32).toString('base64url')
const valid=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{10,160}$/.test(id)
const error=publicMessage=>{throw Object.assign(new Error('Google storage'),{publicMessage})}
function config(){
 const {NUMSPHERE_GOOGLE_ID:client_id,NUMSPHERE_GOOGLE_SECRET:client_secret,NUMSPHERE_PICKER_KEY:picker,NUMSPHERE_STORAGE_KEY:key}=process.env
 const redirect_uri='https://numsphere.netlify.app/connect.html'
 return {client_id,client_secret,redirect_uri,picker,key,ready:!!(client_id&&client_secret&&picker&&key?.length>=32)}
}
function crypt(owner,token){
 const key=createHash('sha256').update(config().key).digest()
 if(typeof token==='string'){
  const iv=randomBytes(12),c=createCipheriv('aes-256-gcm',key,iv)
  c.setAAD(Buffer.from(owner))
  const bytes=Buffer.concat([c.update(token,'utf8'),c.final()])
  return Buffer.concat([iv,c.getAuthTag(),bytes]).toString('base64')
 }
 const data=Buffer.from(token.encrypted,'base64')
 const c=createDecipheriv('aes-256-gcm',key,data.subarray(0,12))
 c.setAAD(Buffer.from(owner));c.setAuthTag(data.subarray(12,28))
 return Buffer.concat([c.update(data.subarray(28)),c.final()]).toString('utf8')
}
async function exchange(values){
 const {client_id,client_secret}=config()
 const res=await fetch('https://oauth2.googleapis.com/token',{method:'POST',body:new URLSearchParams({client_id,client_secret,...values}),signal:AbortSignal.timeout(10000)})
 if(!res.ok)error('Google authorisation expired. Connect again and approve access.')
 return res.json()
}
async function access(owner,record){
 const data=await exchange({grant_type:'refresh_token',refresh_token:crypt(owner,record)})
 if(!data.access_token)error('Reconnect your Google account.')
 return data.access_token
}
async function call(token,url,body,content='application/json'){
 const res=await fetch(url,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,'Content-Type':content},body:body?(Buffer.isBuffer(body)?body:JSON.stringify(body)):undefined,signal:AbortSignal.timeout(15000)})
 if(!res.ok)error('Google could not access the selected file. Check the Google account, API settings and permissions.')
 return res.json()
}
async function privateFile(token,id,mime){
 if(!valid(id))error('Invalid Google file.')
 const info=await call(token,drive+'/'+id+'?fields=id,name,ownedByMe,shared,trashed,mimeType,capabilities(canEdit)')
 if(!info.ownedByMe||info.shared!==false||info.trashed||!info.capabilities?.canEdit||info.mimeType!=='application/vnd.google-apps.'+mime)
  error('Use a private file in your own My Drive. Set access to Restricted and remove other viewers or editors.')
 return info
}
async function prepareTab(token,sheet){
 const base=sheets+sheet
 const doc=await call(token,base+'?fields=sheets(properties(title))')
 if(!doc.sheets.some(s=>s.properties.title===tab)){
  await call(token,base+':batchUpdate',{requests:[{addSheet:{properties:{title:tab,gridProperties:{frozenRowCount:1}}}}]})
 }
 const range=base+'/values/'+tab+'!A1:O1'
 const first=await call(token,range)
 if(!first.values?.length)await call(token,base+'/values:batchUpdate',{valueInputOption:'RAW',data:[{range:tab+'!A1:O1',values:[header]}]})
 else if(JSON.stringify(first.values[0])!==JSON.stringify(header))error('The NumSphere_Results tab already has a different layout. Use a separate spreadsheet.')
}
export async function googleStatus(db,owner){
 const {sheet,title,folder}=await read(db,'google/'+owner)||{}
 return {ready:config().ready,sheet,title,folder}
}
export async function googleAction(db,u,b){
 const {ready,client_id,redirect_uri,picker}=config()
 const key='google/'+u.id,pending='oauth/'+u.key.split('/').at(-1)
 if(b.action==='google:disconnect'){
  await db.delete(key);await db.delete(pending);return {ok:true}
 }
 if(!ready)error('The site owner must configure Google OAuth and Picker in Netlify first.')
 if(b.action==='google:start'){
  const match=String(b.link).match(/^https:\/\/docs\.google\.com\/spreadsheets\/(?:u\/\d+\/)?d\/([\w-]+)(?:[/?#]|$)/)
  if(!valid(match?.[1]))error('Paste the Google Sheets link from the Share menu.')
  const state=random(),verifier=random()
  await db.setJSON(pending,{state,verifier,sheet:match[1],expires:Date.now()+600000})
  const code_challenge=createHash('sha256').update(verifier).digest('base64url')
  const params=new URLSearchParams({client_id,redirect_uri,scope,state,code_challenge,code_challenge_method:'S256',response_type:'code',access_type:'offline',prompt:'select_account consent'})
  return {url:'https://accounts.google.com/o/oauth2/v2/auth?'+params}
 }
 const flow=await read(db,pending)
 if(!flow||flow.expires<Date.now()||flow.state!==b.state)error('Connection expired. Start again from your staff dashboard.')
 if(b.action==='google:exchange'&&flow.verifier&&typeof b.code==='string'){
  const data=await exchange({grant_type:'authorization_code',redirect_uri,code:b.code,code_verifier:flow.verifier})
  if(!data.refresh_token||!data.access_token)error('Please reconnect and allow offline access.')
  await db.setJSON(pending,{state:flow.state,sheet:flow.sheet,expires:flow.expires,encrypted:crypt(u.id,data.refresh_token)})
  return {token:data.access_token,appId:client_id.split('-')[0],picker,sheet:flow.sheet}
 }
 if(b.action!=='google:finish'||!flow.encrypted||b.sheet!==flow.sheet)error('Select the same spreadsheet as the link you entered.')
 const token=await access(u.id,flow)
 const info=await privateFile(token,flow.sheet,'spreadsheet')
 await prepareTab(token,flow.sheet)
 const folder=await call(token,drive,{name:'NumSphere DBM30243 · '+info.name,mimeType:'application/vnd.google-apps.folder'})
 if(!valid(folder.id))error('Could not create the answer folder.')
 await db.setJSON(key,{sheet:flow.sheet,title:info.name,folder:folder.id,encrypted:flow.encrypted})
 await db.delete(pending)
 return {ok:true}
}
async function upload(token,folder,entry,i,file,fileId){
 const boundary=random()
 const meta={id:fileId,name:entry.id+'-'+entry.reg.trim()+'-'+entry.receipt.slice(0,10)+'-'+(i+1)+'.'+file.ext,parents:[folder]}
 const mime={pdf:'application/pdf',jpg:'image/jpeg',png:'image/png'}[file.ext]
 const body=Buffer.concat([Buffer.from('--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify(meta)+'\r\n--'+boundary+'\r\nContent-Type: '+mime+'\r\n\r\n'),Buffer.from(file.data,'base64'),Buffer.from('\r\n--'+boundary+'--')])
 const url='https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart'
 try{await call(token,url,body,'multipart/related; boundary='+boundary)}
 catch(e){
  const existing=await call(token,drive+'/'+fileId+'?fields=id,parents,trashed')
  if(existing.trashed||!existing.parents?.includes(folder))throw e
 }
 return {id:fileId,ext:file.ext}
}
export async function exportWork(db,record,r,entry){
 const token=await access(r.owner,record)
 const {sheet,folder}=record
 await Promise.all([privateFile(token,sheet,'spreadsheet'),privateFile(token,folder,'folder')])
 const range=sheets+sheet+'/values/'+tab+'!A:O'
 const checkpoint='exports/'+r.id+'/'+entry.receipt
 let progress=await read(db,checkpoint)
 if(!progress){
  const ids=entry.files.length?(await call(token,drive+'/generateIds?count='+entry.files.length+'&space=drive')).ids:[]
  const saved=await db.setJSON(checkpoint,{ids,sheet,folder},{onlyIfNew:true})
  if(!saved.modified)throw Error('Already processing')
  progress={ids,sheet,folder}
 }
 if(progress.sheet!==sheet||progress.folder!==folder||progress.ids.length!==entry.files.length)throw Error('Storage changed')
 const files=await Promise.all(entry.files.map((file,i)=>upload(token,folder,entry,i,file,progress.ids[i])))
 const receipts=await call(token,sheets+sheet+'/values/'+tab+'!A:A')
 if(receipts.values?.[0]?.[0]!==header[0])throw Error('Missing results header')
 if(!receipts.values.some(row=>row[0]===entry.receipt)){
  const values=[entry.receipt,new Date(entry.time).toISOString(),r.group,title(entry.id),entry.name,entry.reg,...entry.answers.map(i=>'ABCD'[i]),entry.score,10,...files.map(f=>'https://drive.google.com/open?id='+f.id)]
  await call(token,range+':append?valueInputOption=RAW&insertDataOption=INSERT_ROWS',{values:[values]})
 }
 return files
}
