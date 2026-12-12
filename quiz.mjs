import {papers,marks,title,options} from './lib/papers.mjs'
const $=id=>document.getElementById(id)
const params=new URLSearchParams(location.search)
const id=params.get('set')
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
  const teachers=[...new Map(roster.map(r=>[r.lecturer,r])).values()]
  for(const r of teachers.sort((a,b)=>a.name.localeCompare(b.name))){
   const duplicate=teachers.some(t=>t!==r&&t.name===r.name)
   const groups=roster.filter(c=>c.lecturer===r.lecturer).map(c=>c.group)
   $('lecturer').add(new Option(r.name+(duplicate?' · '+groups.join(', '):''),r.lecturer))
  }
  $('availability').textContent=roster.length?'Choose your lecturer to submit your answers and working. If your lecturer is not listed, choose Independent Practice.':'No lecturers are listed yet. Choose Independent Practice to take the quiz and download your work as a PDF.'

 }catch{
  $('availability').textContent='The lecturer list could not load. Refresh the page to try again or choose Independent Practice.'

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
 const lecturer=$('lecturer').value
 const classId=lecturer?$('group').value:''
 if(lecturer&&!roster.some(r=>r.lecturer===lecturer&&r.id===classId))return message('Please choose your class.')
 profile={classId}
 if(classId){
  Object.assign(profile,{name:$('student').value.trim(),reg:$('reg').value.trim()})
  if(!profile.name||!profile.reg||!/^[a-zA-Z0-9 -]+$/.test(profile.reg))return message('Enter your name and registration number.')
  $('destination').textContent='Send to '+$('lecturer').selectedOptions[0].text+' · '+$('group').selectedOptions[0].text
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
function questionText(i,html=false){
 const [a,b,c,point,factor]=papers[id][i]
 const limit=x=>html?'<span class="lim">lim<small>x → '+x+'</small></span>':'lim (x → '+x+') '
 const fraction=(n,d)=>html?'<span class="frac"><span>'+n+'</span><span>'+d+'</span></span>':'('+n+') / ('+d+')'
 if(i){
  const f=fraction(b,c)
  const wrap=factor||i===2
  const grouped=html?'<span class="grouped"><span>(</span>'+f+'<span>)</span></span>':'('+f+')'
  return ['Evaluate the limit.',limit(a)+(factor||'')+(wrap?grouped:f)]
 }
 if(!point)return [a,b]
 const given=text=>html?'<span class="given">'+limit(point)+text+'</span>':limit(point)+text
 const prompt='Given '+given(a)+(factor?' and '+given(factor):'')+', evaluate the following limit.'
 return [prompt,limit(point)+(b.includes(' / ')?fraction(...b.split(' / ')):b)]
}
function render(i){
 message();finish();index=i;navigation()
 $('review').hidden=true;$('question').hidden=false
 $('heading').textContent='Question '+(i+1)+' · '+marks[i]+' marks'
 const [prompt,formula]=questionText(i,true)
 $('prompt').innerHTML=prompt
 $('formula').innerHTML=formula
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
  const lines=[title(id),profile.classId?profile.name+' · '+profile.reg:'Independent Practice','Question '+(i+1)+' · '+marks[i]+' marks',...questionText(i),'Selected answer: '+selected(i),'Working']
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
  item(root,'small',offline?'Local practice only. No submission recorded.':result.receipt?'Sent to your lecturer · Receipt '+result.receipt:'Independent Practice · No answers sent to a lecturer')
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
$('lecturer').onchange=()=>{
 message()
 const lecturer=$('lecturer').value
 $('identity').hidden=!lecturer
 const groups=roster.filter(r=>r.lecturer===lecturer)
 $('group').replaceChildren()
 if(groups.length>1)$('group').add(new Option('Choose your class',''))
 for(const r of groups)$('group').add(new Option(r.group,r.id))
 $('group').disabled=groups.length===1
}
$('begin').onclick=()=>start(false)
$('resume').onclick=()=>start(true)
$('prev').onclick=()=>render(index-1)
$('next').onclick=()=>index===2?review():render(index+1)
$('edit').onclick=()=>render(0)
if(Object.hasOwn(papers,id)){
 $('title').textContent=title(id)
 $('start').hidden=false
 try{$('resume').hidden=!sessionStorage.getItem(key)}catch{}
 directory()
}else message('Choose a quiz from the NumSphere dashboard.')
