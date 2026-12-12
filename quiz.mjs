import {papers,marks,title,options} from './lib/papers.mjs'
const $=id=>document.getElementById(id)
const params=new URLSearchParams(location.search)
const id=params.get('set'),inbox=params.has('inbox')
const endpoint='/.netlify/functions/quiz'
const letters='ABCD',key='numsphere.practice.v1.'+id
let state,index=0,timer,roster=[],profile,pen='pen',stroke,pointer
const paper=$('paper'),ctx=paper.getContext('2d')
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
 if(!res.ok)throw Error(data.error||'Please retry.')
 return data
}
async function directory(){
 try{
  roster=await api()
  for(const r of roster){
   const select=inbox?$('classList'):$('group')
   select.add(new Option(r.name+' · '+r.group,r.id))
  }
  $('availability').textContent=roster.length?'Select your registered class to send files.':'No registered classes yet. Independent practice and PDF downloads are available.'
  if(inbox&&!roster.length)message('No registered classes yet.')
 }catch{
  $('availability').textContent='Class directory unavailable. Independent practice is available.'
  if(inbox)message('Class directory unavailable.')
 }
}
function save(){
 try{sessionStorage.setItem(key,JSON.stringify(state))}
 catch{message('Draft storage full. Download your work before leaving.')}
}
function tick(){
 const left=Math.ceil((state.started+900000-Date.now())/1000)
 $('time').textContent=left<=0?'Time up · Finish your practice':Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
}
function start(resume){
 message()
 const classId=$('group').value
 profile={classId}
 if(classId){
  Object.assign(profile,{name:$('student').value.trim(),reg:$('reg').value.trim(),code:$('code').value.trim()})
  if(!profile.name||!profile.code||!profile.reg||!/^[a-zA-Z0-9 -]+$/.test(profile.reg))return message('Enter your name, registration number and class code.')
  $('destination').textContent='Send to '+$('group').selectedOptions[0].text
 }else{
  let guest=crypto.randomUUID()
  try{guest=localStorage.getItem('numsphere.guest')||guest;localStorage.setItem('numsphere.guest',guest)}catch{}
  profile.guest=guest
 }
 state=resume?JSON.parse(sessionStorage.getItem(key)):{answers:[null,null,null],boards:[[],[],[]],started:Date.now(),attempt:crypto.randomUUID()}
 $('start').hidden=true
 $('uploads').hidden=!classId
 $('quiz').hidden=$('download').hidden=false
 save();tick();timer=setInterval(tick,1000);render(0)
}
function selected(i){
 const n=state.answers[i]
 return n===null?'Unanswered':letters[n]+' · '+options(id,i)[n]
}
function navigation(){
 $('progress').textContent=state.answers.filter(a=>a!==null).length+' / 3 answered'
 $('tabs').replaceChildren()
 for(let i=0;i<3;i++){
  const b=item($('tabs'),'button','Q'+(i+1)+(state.answers[i]!==null?' ✓':''),()=>render(i))
  b.classList.toggle('active',i===index)
 }
 item($('tabs'),'button','Review',review).classList.toggle('active',index===3)
}
function expression(i){
 const [a,b,c,,factor]=papers[id][i]
 return i?'lim (x → '+a+')  '+(factor||'')+'('+b+') / ('+c+')':b
}
function render(i){
 message();finish();index=i;navigation()
 $('review').hidden=true;$('question').hidden=false
 const [a,b,c,,factor]=papers[id][i]
 $('heading').textContent='Question '+(i+1)+' · '+marks[i]+' marks'
 $('prompt').textContent=i?'Evaluate the limit.':a
 $('formula').innerHTML=i?'<span class="lim">lim<small>x → '+a+'</small></span>'+(factor||'')+'<span class="frac"><span>'+b+'</span><span>'+c+'</span></span>':b
 $('choices').replaceChildren()
 options(id,i).forEach((value,n)=>{
  const button=item($('choices'),'button',letters[n]+' · '+value,()=>{
   state.answers[i]=n;save();navigation()
   Array.from($('choices').children).forEach((el,j)=>highlight(el,n===j))
  })
  highlight(button,state.answers[i]===n)
 })
 $('prev').disabled=i===0
 $('next').textContent=i===2?'Review →':'Next →'
 redraw()
}
function highlight(el,on){
 el.classList.toggle('active',on);el.setAttribute('aria-pressed',String(on))
}
function review(){
 finish();index=3;navigation();message()
 $('question').hidden=true;$('review').hidden=false
 $('summary').replaceChildren()
 for(let i=0;i<3;i++)item($('summary'),'p','Question '+(i+1)+' · '+selected(i))
 $('submit').disabled=state.answers.includes(null)
 if($('submit').disabled)item($('summary'),'p','Answer every question before submitting.')
}
function draw(c,s){
 c.strokeStyle=s.erase?'white':'#0a3973'
 c.lineWidth=s.erase?44:5
 c.lineJoin=c.lineCap='round'
 c.beginPath();c.moveTo(...s.points[0])
 for(const point of s.points)c.lineTo(...point)
 c.stroke()
}
function paint(c,i){
 c.fillStyle='white';c.fillRect(0,0,1200,960)
 state.boards[i].forEach(s=>draw(c,s))
}
function redraw(){paint(ctx,index)}
function point(e){
 const r=paper.getBoundingClientRect()
 return [Math.round((e.clientX-r.left)*1200/r.width),Math.round((e.clientY-r.top)*960/r.height)]
}
paper.onpointerdown=e=>{
 if(stroke||e.button!==0)return
 pointer=e.pointerId;paper.setPointerCapture(pointer)
 const p=point(e)
 stroke={erase:pen==='erase',points:[p,p]}
 state.boards[index].push(stroke);draw(ctx,stroke)
}
paper.onpointermove=e=>{
 if(!stroke||pointer!==e.pointerId)return
 const p=point(e)
 draw(ctx,{erase:stroke.erase,points:[stroke.points.at(-1),p]})
 stroke.points.push(p)
}
function finish(e){
 if(!stroke||(e&&pointer!==e.pointerId))return
 stroke=null;save()
}
paper.onpointerup=paper.onpointercancel=paper.onlostpointercapture=finish
for(const tool of ['erase','pen'])$(tool).onclick=()=>{
 pen=tool;highlight($('pen'),pen==='pen');highlight($('erase'),pen==='erase')
}
$('undo').onclick=()=>{state.boards[index].pop();redraw();save()}
$('clear').onclick=()=>{if(confirm('Clear this question’s board?')){state.boards[index]=[];redraw();save()}}
async function pdf(){
 const doc=await PDFLib.PDFDocument.create()
 const canvas=document.createElement('canvas')
 canvas.width=1200;canvas.height=1660
 const c=canvas.getContext('2d')
 for(let i=0;i<3;i++){
  c.fillStyle='white';c.fillRect(0,0,1200,1660)
  c.fillStyle='#103465';c.font='bold 38px sans-serif'
  c.fillText('NumSphere · DBM30243 · Numerical Analysis',50,82)
  c.font='32px sans-serif'
  const lines=[title(id),profile.classId?profile.name+' · '+profile.reg:'Independent practice','Question '+(i+1)+' · '+marks[i]+' marks',i?'Evaluate the limit.':papers[id][0][0],expression(i),'Selected answer: '+selected(i),'Working']
  lines.forEach((line,j)=>c.fillText(line,50,150+j*66,1100))
  c.save();c.translate(50,610);c.scale(11/12,11/12);paint(c,i);c.restore()
  c.strokeStyle='#a8cce6';c.strokeRect(50,610,1100,880)
  c.fillText('Page '+(i+1)+' of 3',50,1590)
  const image=await doc.embedJpg(canvas.toDataURL('image/jpeg',.87))
  doc.addPage([600,830]).drawImage(image,{x:0,y:0,width:600,height:830})
 }
 return new Blob([await doc.save()],{type:'application/pdf'})
}
function download(blob,name){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
$('pdf').onclick=async()=>{
 try{download(await pdf(),'NumSphere-'+id+'.pdf')}catch{message('PDF could not be generated. Please reload after saving your draft.')}
}
function encode(file){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader()
  reader.onload=()=>resolve({ext:{'application/pdf':'pdf','image/png':'png','image/jpeg':'jpg'}[file.type],data:reader.result.split(',')[1]})
  reader.onerror=()=>reject(Error('Cannot read file.'))
  reader.readAsDataURL(file)
 })
}
async function attachments(){
 if(!profile.classId)return []
 const files=Array.from($('files').files)
 if(files.length>3||files.some(f=>!['application/pdf','image/png','image/jpeg'].includes(f.type)||!f.size))throw Error('Choose up to three PDF, JPG or PNG files.')
 if($('include').checked&&state.boards.some(b=>b.length))files.push(await pdf())
 if(files.reduce((n,f)=>n+f.size,0)>3500000)throw Error('Files exceed 3.5 MB. Reduce the size and retry.')
 return Promise.all(files.map(encode))
}
$('submit').onclick=async()=>{
 if($('quiz').inert)return
 $('quiz').inert=true;message('Submitting…')
 try{
  const payload={...profile,id,answers:state.answers,attempt:state.attempt,action:'submit',files:await attachments()}
  let result,offline=false
  try{result=await api(payload)}catch(error){
   if(profile.classId)throw error
   const {grade}=await import('./lib/mark.mjs')
   result=grade(id,state.answers);offline=true
  }
  clearInterval(timer);message()
  try{sessionStorage.removeItem(key)}catch{}
  $('quiz').hidden=true
  const root=$('results');root.hidden=false
  item(root,'h2','Your score · '+result.score+' / 10')
  item(root,'small',offline?'Local practice only. No submission recorded.':result.receipt?'Sent to your lecturer · Receipt '+result.receipt:'Independent practice · Submitted')
  result.details.forEach((d,i)=>{
   item(root,'h3','Question '+(i+1)+' · '+d.awarded+'/'+marks[i]+' · '+(d.awarded?'Correct':'Incorrect')).className=d.awarded?'ok':'wrong'
   item(root,'div','Your answer: '+selected(i))
   item(root,'p','Answer: '+letters[d.correct]+' · '+options(id,i)[d.correct]+'. '+d.why)
  })
  item(root,'button','Try again',()=>location.reload())
  scrollTo(0,0)
 }catch(error){message(error.message||'Submission failed. Please retry.')}
 finally{$('quiz').inert=false}
}
$('group').onchange=()=>{$('identity').hidden=!$('group').value}
$('begin').onclick=()=>start(false)
$('resume').onclick=()=>start(true)
$('prev').onclick=()=>render(index-1)
$('next').onclick=()=>index===2?review():render(index+1)
$('edit').onclick=()=>render(0)
let session=0
function lock(){
 resetConfig();session++;$('rows').replaceChildren();$('secret').value='';message()
}
$('lock').onclick=$('classList').onchange=lock
$('load').onclick=async()=>{
 const auth={classId:$('classList').value,secret:$('secret').value}
 lock()
 const token=session
 try{
  const rows=await api({...auth,action:'list'})
  if(token!==session)return
  item($('rows'),'h3',rows.length+' submissions')
  for(const row of rows){
   const box=item($('rows'),'article','')
   item(box,'strong',title(row.id)+' · '+row.score+'/10')
   item(box,'small',new Date(row.time).toLocaleString()+' · '+row.files+' files')
   const open=item(box,'button','View submission',async()=>{
    try{
     const data=await api({...auth,action:'read',receipt:row.receipt})
     if(token!==session)return
     open.remove()
     item(box,'p',data.name+' · '+data.reg)
     data.answers.forEach((n,i)=>item(box,'div','Q'+(i+1)+' · '+letters[n]+' · '+options(row.id,i)[n]))
     data.files.forEach((file,i)=>item(box,'button','Download '+(i+1)+' · '+file.ext.toUpperCase(),()=>{
      const bytes=Uint8Array.from(atob(file.data),c=>c.charCodeAt(0))
      download(new Blob([bytes],{type:'application/octet-stream'}),'NumSphere-'+row.receipt+'-'+(i+1)+'.'+file.ext)
     }))
    }catch(e){message(e.message)}
   })
  }
 }catch(e){message(e.message)}
}
if(inbox){
 $('title').textContent='Lecturer inbox'
 $('inbox').hidden=false
 addEventListener('pagehide',lock)
 directory()
}else if(Object.hasOwn(papers,id)){
 $('title').textContent=title(id)
 $('start').hidden=false
 try{$('resume').hidden=!sessionStorage.getItem(key)}catch{}
 directory()
}else message('Choose a quiz from the NumSphere dashboard.')

function resetConfig(){
 for(const id of ['classCode','lecturerKey','settings'])$(id).value=''
 $('config').hidden=true
 $('copy').textContent='Copy private configuration'
}
$('reset').onclick=resetConfig
$('generate').onclick=()=>{
 const name=$('teacher').value.trim(),group=$('courseGroup').value.trim()
 if(!name||!group)return message('Enter a lecturer name and class.')
 message();resetConfig()
 const code=crypto.randomUUID().replaceAll('-','').slice(0,12)
 const secret=crypto.randomUUID()
 $('classCode').value=code
 $('lecturerKey').value=secret
 $('settings').value=JSON.stringify([{id:crypto.randomUUID(),name,group,code,secret}])
 $('config').hidden=false
}
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('settings').value);$('copy').textContent='Copied'}
 catch{$('settings').select();message('Select Copy on your device.')}
}
