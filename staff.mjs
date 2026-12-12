import {title,options} from './lib/papers.mjs'
const $=id=>document.getElementById(id),letters='ABCD'
const endpoint='/.netlify/functions/staff'
function message(text=''){$('error').textContent=text}
function item(parent,tag,text,handler){
 const el=document.createElement(tag)
 el.textContent=text
 if(handler)el.onclick=handler
 parent.append(el)
 return el
}
async function api(body){
 const res=await fetch(endpoint,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{cache:'no-store'})
 if(!res.headers.get('content-type')?.includes('application/json'))throw Error('Service unavailable. Download a PDF or retry later.')
 const data=await res.json()
 if(!res.ok){if(res.status===403&&!$('workspace').hidden)signIn();throw Error(data.error||'Please retry.')}
 return data
}
function download(blob,name){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
function csvCell(value){
 const text=String(value??'')
 const escaped=/^[\s\u0000-\u001f]*[=+@-]/.test(text)?"'"+text:text
 return '"'+escaped.replaceAll('"','""')+'"'
}
async function exportResults(button,rows,auth,token){
 button.disabled=true
 try{
  const data=[['Receipt','Submitted (UTC)','Class','Assessment','Name','Registration','Q1','Q2','Q3','Score','Maximum']]
  for(let i=0;i<rows.length;i+=10){
   button.textContent='Preparing '+i+' / '+rows.length
   const batch=await submissions({...auth,action:'results',ids:rows.slice(i,i+10).map(r=>r.receipt)})
   if(token!==session)return
   for(const r of batch)data.push([r.receipt,new Date(r.time).toISOString(),r.group,title(r.id),r.name,r.reg,...r.answers.map(a=>letters[a]),r.score,10])
  }
  const csv=data.map(row=>row.map(csvCell).join(',')).join('\r\n')
  download(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}),'NumSphere-'+data[1][2].replace(/[^a-z0-9_-]/gi,'_')+'-results.csv')
 }catch(e){message(e.message)}
 finally{button.disabled=false;button.textContent='Download results (CSV)'}
}
async function archive(button,rows,auth,token){
 const label=button.textContent
 button.disabled=true
 try{
  const {zipSync}=await import('./lib/fflate.mjs')
  const files={}
  for(const [index,row] of rows.entries()){
   button.textContent='Preparing '+(index+1)+' / '+rows.length
   const data=await submissions({...auth,action:'read',receipt:row.receipt})
   if(token!==session)return
   const folder=row.id+'/'+data.reg.replace(/[^a-zA-Z0-9_-]/g,'_')+'-'+row.receipt+'/'
   data.files.forEach((file,i)=>{
    files[folder+(i+1)+'.'+file.ext]=Uint8Array.from(atob(file.data),c=>c.charCodeAt(0))
   })
   if(data.driveFiles?.length){
    files[folder+'Drive-links.txt']=new TextEncoder().encode(data.driveFiles.map(f=>'https://drive.google.com/open?id='+f.id).join('\n'))
   }
  }
  download(new Blob([zipSync(files,{level:0})],{type:'application/zip'}),'NumSphere-'+rows[0].receipt.slice(0,10)+'.zip')
 }catch(e){message(e.message)}
 finally{button.disabled=false;button.textContent=label}
}
let session=0
function lock(){
 session++;$('rows').replaceChildren();message()
}
$('lock').onclick=$('classList').onchange=lock
$('load').onclick=async()=>{
 const auth={classId:$('classList').value}
 lock()
 const token=session
 try{
  const rows=await submissions({...auth,action:'list'})
  if(token!==session)return
  item($('rows'),'h3',rows.length+' submissions')
  if(rows.length)item($('rows'),'button','Download results (CSV)',e=>exportResults(e.currentTarget,rows,auth,token))
  const uploads=rows.filter(row=>row.files)
  if(uploads.length){
   const batches=item($('rows'),'details','')
   item(batches,'summary','Download working (ZIP) · '+uploads.length+' submissions')
   item(batches,'small','Up to 10 submissions per ZIP. Save these private files on an approved device. Originals stay in the inbox.')
   for(let i=0;i<uploads.length;i+=10){
    const part=uploads.slice(i,i+10)
    item(batches,'button','ZIP · '+(i+1)+'–'+(i+part.length),e=>archive(e.currentTarget,part,auth,token))
   }
  }
  for(const row of rows){
   const box=item($('rows'),'article','')
   item(box,'strong',title(row.id)+' · '+row.score+'/10')
   item(box,'small',new Date(row.time).toLocaleString()+' · '+row.files+' files')
   const open=item(box,'button','View submission',async()=>{
    try{
     const data=await submissions({...auth,action:'read',receipt:row.receipt})
     if(token!==session)return
     open.remove()
     item(box,'p',data.name+' · '+data.reg)
     data.answers.forEach((n,i)=>item(box,'div','Q'+(i+1)+' · '+letters[n]+' · '+options(row.id,i)[n]))
     for(const f of data.driveFiles||[]){
      const a=item(box,'a','Open '+f.ext.toUpperCase()+' in Drive ↗')
      a.href='https://drive.google.com/open?id='+encodeURIComponent(f.id)
      a.target='_blank';a.rel='noopener noreferrer';a.style.display='block'
     }
     data.files.forEach((file,i)=>item(box,'button','Download '+(i+1)+' · '+file.ext.toUpperCase(),()=>{
      const bytes=Uint8Array.from(atob(file.data),c=>c.charCodeAt(0))
      download(new Blob([bytes],{type:'application/octet-stream'}),'NumSphere-'+row.receipt+'-'+(i+1)+'.'+file.ext)
     }))
    }catch(e){message(e.message)}
   })
  }
 }catch(e){message(e.message)}
}
async function submissions(data){
 const res=await fetch('/.netlify/functions/quiz',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 if(res.status===403){signIn();throw Error('Access denied. Sign in again.')}
 if(!res.ok)throw Error('Cannot load submissions. Please retry.')
 return res.json()
}
const hash=new URLSearchParams(location.hash.slice(1))
const action=hash.has('invite_token')?'invite':'reset'
let token=hash.get('invite_token')||hash.get('recovery_token')
if(location.hash)history.replaceState(null,'',location.pathname)
let expiry
function note(text=''){$('message').textContent=text}
function signIn(form='login'){
 clearScript();$('integration').open=false;$('move').checked=false
 clearTimeout(expiry)
 lock();note()
 $('workspace').hidden=true;$('auth').hidden=false
 for(const id of ['login','reset','recovery'])$(id).hidden=id!==form
 for(const id of ['assigned','rows','classList','existing','who'])$(id).replaceChildren()
 for(const form of document.forms)form.reset()
}
function submit(id,fn){
 $(id).onsubmit=async event=>{
  event.preventDefault()
  const button=$(id).querySelector('button')
  button.disabled=true;message();note()
  try{await fn()}catch(e){message(e.message)}
  finally{button.disabled=false}
 }
}
async function dashboard(){
 const user=await api({action:'me'})
 const admin=user.role==='Admin'
 lock()
 $('auth').hidden=true;$('workspace').hidden=false;$('admin').hidden=!admin
 $('who').textContent=(user.role||'Staff')+' · '+user.email
 $('normal').hidden=$('passwordBox').open=!!user.temporary
 $('first').hidden=!user.temporary
 clearTimeout(expiry)
 expiry=setTimeout(()=>{signIn();note('Session ended. Sign in again.')},3600000)
 if(user.temporary)return
 renderSync(user)
 const storage=user.storage
 $('legacy').hidden=!storage.sheet
 $('storeState').textContent=storage.sheet?'Connected · '+storage.title:storage.ready?'Paste your link, then select the same sheet in Google.':'Google connection awaits project setup. Current submissions use Netlify storage.'
 $('openSheet').hidden=$('openFolder').hidden=$('disconnect').hidden=!storage.sheet
 $('sheet').value=storage.sheet?'https://docs.google.com/spreadsheets/d/'+storage.sheet+'/edit':''
 $('openSheet').href=$('sheet').value
 $('openFolder').href='https://drive.google.com/drive/folders/'+storage.folder
 if(location.search.includes('connected=1')){note('Google Sheet connected.');history.replaceState(null,'',location.pathname)}
 $('assigned').replaceChildren();$('classList').replaceChildren()
 $('existing').replaceChildren(new Option('New class',''))
 for(const r of user.groups){
  const label=r.name+' · '+r.group
  const card=item($('assigned'),'article','')
  item(card,'b',label)
  if(admin&&!r.email){
   item(card,'small','Unassigned · select this class above to assign a lecturer.')
   $('existing').add(new Option(label,r.id))
   continue
  }
  if(admin)item(card,'small',r.email)
  $('classList').add(new Option(label,r.id))
  if(admin)item(card,'button','Remove access',async()=>{
   if(!confirm('Remove access to '+label+'? The class will stop accepting submissions. Existing submissions will be retained.'))return
   try{await api({action:'unlink',id:r.id});await dashboard()}catch(e){message(e.message)}
  })
 }
 $('useMine').onclick=()=>{
  $('lectEmail').value=user.email
  $('teacher').focus()
 }
 $('existing').onchange=()=>{
  const r=user.groups.find(r=>r.id===$('existing').value)
  $('teacher').value=r?.name||'';$('group').value=r?.group||''
 }
 $('inbox').hidden=!$('classList').options.length
 if(!user.groups.length)item($('assigned'),'p','No assigned classes.')
}
submit('login',async()=>{
 const password=$('password').value;$('password').value=''
 await api({action:'login',email:$('email').value,password})
 await dashboard()
})
$('forgot').onclick=()=>{
 const address=$('email').value
 signIn('recovery');$('address').value=address
}
$('cancel').onclick=()=>signIn()
submit('recovery',async()=>{
 await api({action:'forgot',email:$('address').value})
 signIn();note('If this address is registered, check your inbox and spam folder for the reset link.')
})
submit('reset',async()=>{
 if($('newPass').value!==$('repeat').value)return message('Passwords must match.')
 await api({action,token,password:$('newPass').value})
 token=null;signIn();note('Password saved. Sign in with your new password.')
})
submit('change',async()=>{
 if($('nextPass').value!==$('again').value)return message('Passwords must match.')
 await api({action:'changePassword',current:$('current').value,password:$('nextPass').value})
 signIn();note('Password changed. Sign in with the new password.')
})
function clearScript(){
 $('generated').hidden=true
 $('scriptCode').value=''
 $('syncNote').textContent=''
}
window.addEventListener('pagehide',clearScript)
function renderSync(user){
 clearScript()
 const s=user.sync
 const master=user.template
 $('master').hidden=user.role!=='Admin'
 $('masterLink').value=master?'https://docs.google.com/spreadsheets/d/'+master+'/edit':''
 $('createCopy').href=master?'https://docs.google.com/spreadsheets/d/'+master+'/copy':''
 $('startCopy').hidden=!!s||!master
 $('waiting').hidden=!!s||!!master
 showLink(s?.sheet||user.bookmark)
 $('shortcut').disabled=$('bookmark').querySelector('button').hidden=!!s
 $('bookmark').querySelector('small').hidden=!!s
 $('paired').hidden=!s
 $('pairing').hidden=!!s||!master
 $('driveFolder').href=s?'https://drive.google.com/drive/folders/'+s.folder:''
 $('syncStatus').textContent=s?'Connected · '+(s.move?'Move verified attachments':'Keep both copies')+' · Last poll: '+(s.last?new Date(s.last).toLocaleString():'waiting')+'. Check your sheet for completed transfers.':'Optional · Sync off'
}
function syncButton(id,fn){
 $(id).onclick=async()=>{
  $(id).disabled=true
  try{await fn()}catch(e){$('syncNote').textContent=e.message}
  finally{$(id).disabled=false}
 }
}
syncButton('prepare',async()=>{
 clearScript()
 const link=$('shortcut').value.trim()
 if(!link)throw Error('Enter your private Google Sheet link.')
 await api({action:'bookmark',link})
 const setup=await api({action:'sync:prepare',move:$('move').checked})
 if($('workspace').hidden)return
 showLink(setup.sheet)
 $('scriptCode').value=[setup.id,setup.sheet,setup.secret].join('.')
 $('generated').hidden=false
 $('syncNote').textContent='Regenerate the code if you change the link or storage option.'
})
$('shortcut').oninput=$('move').onchange=clearScript
syncButton('copyCode',async()=>{
 try{await navigator.clipboard.writeText($('scriptCode').value);$('syncNote').textContent='Copied. In your copy choose NumSphere → Activate.'}
 catch{$('scriptCode').select();$('syncNote').textContent='Select Copy on your device.'}
})
syncButton('checkSync',async()=>renderSync(await api({action:'me'})))
syncButton('stopSync',async()=>{
 if(!confirm('Stop new transfers? Existing records and files will remain.'))return
 await api({action:'sync:stop'})
 renderSync(await api({action:'me'}))
 $('move').checked=false
 $('syncNote').textContent='Disconnected. Choose NumSphere → Remove timer in your sheet. For older scripts run stopNumSphere.'
})
function showLink(id){
 $('visit').hidden=!id
 $('shortcut').value=id?'https://docs.google.com/spreadsheets/d/'+id+'/edit':''
 $('visit').href=$('shortcut').value
}
submit('saveMaster',async()=>{
 await api({action:'template',link:$('masterLink').value})
 renderSync(await api({action:'me'}))
 $('master').open=false
 $('syncNote').textContent='Template saved. Use Create My Spreadsheet for your own classes.'
})
submit('bookmark',async()=>{
 await api({action:'bookmark',link:$('shortcut').value})
 showLink((await api({action:'me'})).bookmark)
 note($('shortcut').value?'Private shortcut saved.':'Shortcut removed.')
})
submit('connect',async()=>{
 const response=await api({action:'google:start',link:$('sheet').value.trim()})
 location.assign(response.url)
})
$('disconnect').onclick=async()=>{
 if(!confirm('Stop future exports? Existing files stay in Google. New submissions will use Netlify storage.'))return
 try{await api({action:'google:disconnect'});await dashboard()}catch(e){message(e.message)}
}
submit('register',async()=>{
 const password=$('temporary').value;$('temporary').value=''
 const result=await api({action:'assign',password,email:$('lectEmail').value,name:$('teacher').value,group:$('group').value,id:$('existing').value})
 $('register').reset()
 await dashboard()
 note(result.created?'Lecturer registered. Share the temporary password privately.':'Class assigned to the existing account.')
})
$('logout').onclick=async()=>{
 signIn()
 try{await api({action:'logout'});note('Signed out.')}
 catch{message('Sign out could not be confirmed. Retry or clear site data before sharing this device.')}
}
addEventListener('pagehide',()=>signIn())
addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
if(token)signIn('reset')
else dashboard().catch(()=>signIn())
