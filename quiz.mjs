import {finalQuestion} from './lib/fe-view.mjs'
import {isTest,tests} from './lib/tests.mjs'
import {finals,isFinal} from './lib/final.mjs'
import {submissionPolicy,papers,marks as quizMarks,title,options} from './lib/papers.mjs'
const $=id=>document.getElementById(id)
const params=new URLSearchParams(location.search)
const id=params.get('set')
const test=isTest(id)
const final=isFinal(id),longPaper=final||test
const exam=test?tests[id]:finals[id]
const session25=id==='fe25-1'
const marks=longPaper?exam.map(q=>q[1]):quizMarks
const count=marks.length
const policy=submissionPolicy(test?'test':final?'final':'quiz',count)
const total=policy.maximum
const label=i=>longPaper?exam[i][0]:String(i+1)
if(test){
 document.body.classList.add('exam','test')
 document.title=title(id)+' · NumSphere'
 $('title').insertAdjacentHTML('beforebegin','<img class="testArt" alt="Nubo with a checklist" src="nubo-test.png">')
 $('start').querySelector('h2').textContent='2 questions · 11 parts · 100 marks · 1 hour'
 $('start').querySelector('p').textContent='Choose any parts to practise. Answer at least one, then tap Review. Each original mark counts twice. Skipped parts earn zero. The timer is a guide.'
 $('begin').textContent='Begin Test →'
 $('formulaHelp').hidden=false
}else if(final){
 document.body.classList.add('exam')
 $('formulaHelp').hidden=false
 document.title='Final Exam · NumSphere'
 $('start').querySelector('h2').textContent='4 questions · 18 parts · 100 marks · 2 hours'
 $('begin').textContent='Begin Final Exam →'
 $('start').querySelector('p').textContent='Objective practice · '+(session25?'2 May 2026':'4 November 2026')+'. Choose any parts to practise. Answer at least one, then tap Review to submit. Unanswered parts earn 0 marks. Your score is always out of 100. Use the whiteboard and download your working as a PDF. The timer is a guide.'
}
const endpoint='/.netlify/functions/quiz'
const letters='ABCD',regularKey='numsphere.practice.v1.'+id
let access=false,key=regularKey
window.addEventListener('pageshow',e=>{if(e.persisted&&access)location.reload()})
if(params.get('access')==='student'){

 try{
  const handoff=JSON.parse(sessionStorage.getItem('ns.open.'+id))
  sessionStorage.removeItem('ns.open.'+id)
  if(handoff?.expires>Date.now())$('accessNumber').value=handoff.reg
 }catch{}
}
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
  $('availability').textContent=roster.length?'Choose your lecturer to submit your answers and working. If your lecturer is not listed, choose Independent Practice.':'No lecturers are listed yet. Choose Independent Practice to continue.'

 }catch{
  $('availability').textContent='The lecturer list could not load. Refresh the page to try again or choose Independent Practice.'

 }
}
function save(){
 try{sessionStorage.setItem(key,JSON.stringify(state))}
 catch{message('Draft storage full. Download your work before leaving.')}
}
function tick(){
 const left=Math.ceil((state.started+(test?3600000:final?7200000:900000)-Date.now())/1000)
 $('time').textContent=left<=0?'Time up · Finish your practice':Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
}
const savedKey='numsphere.lecturerStudents.v1'
let available=[]
function savedProfiles(){
 try{
  const list=JSON.parse(localStorage.getItem(savedKey)||'[]')
  return list.filter(r=>r&&['classId','reg','name'].every(k=>typeof r[k]==='string'&&r[k].trim()))
 }catch{return []}
}
const sameStudent=(a,b)=>a.classId===b.classId&&a.reg.toUpperCase().replaceAll(' ','')===b.reg.toUpperCase().replaceAll(' ','')
function storeProfile(person,forget=false){
 const list=savedProfiles().filter(r=>!sameStudent(r,person))
 if(!forget)list.push({classId:person.classId,name:person.name,reg:person.reg})
 try{localStorage.setItem(savedKey,JSON.stringify(list));return true}
 catch{return false}
}
function loadNames(groups){
 const classes=new Map(groups.map(g=>[g.id,g.group]))
 available=savedProfiles().filter(r=>classes.has(r.classId)).sort((a,b)=>a.name.localeCompare(b.name))
 const menu=$('savedStudent')
 menu.replaceChildren(new Option('Choose your name',''))
 available.forEach((r,n)=>{
  const duplicate=available.some(x=>x!==r&&x.name.toUpperCase()===r.name.toUpperCase()&&x.classId===r.classId)
  menu.add(new Option(r.name+' · '+classes.get(r.classId)+(duplicate?' · …'+r.reg.slice(-4):''),String(n)))
 })
 menu.add(new Option('Enter new student details','new'))
 $('savedLabel').hidden=!available.length
 menu.value=available.length?'':'new'
 menu.onchange()
}
$('savedStudent').onchange=()=>{
 message()
 const choice=$('savedStudent').value
 const person=available[choice]
 $('newStudent').hidden=choice!=='new'
 $('knownStudent').hidden=!person
 $('student').value=$('reg').value=''
 $('group').value=person?person.classId:$('group').options[0]?.value||''
 $('knownClass').textContent=person?'Class · '+$('group').selectedOptions[0].text:''
}
$('forgetStudent').onclick=()=>{
 const person=available[$('savedStudent').value]
 if(!person||!confirm('Forget this name on this browser? Submitted records will stay unchanged.'))return
 if(!storeProfile(person,true))return message('Unable to remove this profile. Check browser storage.')
 $('lecturer').onchange()
}
async function start(resume){
 access=!$('lecturer').value && Boolean($('accessNumber').value.trim())
 if(access){
  $('start').inert=true
  try{
   const {openAccess}=await import('./access.mjs')
   const {auth}=await openAccess($('accessNumber').value)
   key=regularKey+'.student.'+auth.proof.slice(0,24)
   profile={classId:'',access:true,...auth}
   if(sessionStorage.getItem(key))resume=confirm('Resume your saved Independent Practice draft? Cancel starts a new attempt.')
  }catch(e){return message(e.message)}
  finally{$('start').inert=false}
 }else key=regularKey
 message()
 const lecturer=access?'':$('lecturer').value
 if(lecturer&&!$('savedStudent').value)return message('Choose your name or enter new student details.')
 const saved=lecturer?available[$('savedStudent').value]:null
 const classId=lecturer?(saved?.classId||$('group').value):''
 if(lecturer&&!roster.some(r=>r.lecturer===lecturer&&r.id===classId))return message('Please choose your class.')
 if(!access)profile={classId}
 if(classId){
  Object.assign(profile,saved?{name:saved.name,reg:saved.reg}:{name:$('student').value.trim(),reg:$('reg').value.trim()})
  if(!profile.name||!profile.reg||!/^[a-zA-Z0-9 -]+$/.test(profile.reg))return message('Enter your name and registration number.')
  if(!saved&&$('rememberStudent').checked&&!storeProfile(profile))message('Browser storage unavailable. You can continue without saving your details.')
  $('destination').textContent='Send to '+$('lecturer').selectedOptions[0].text+' · '+$('group').selectedOptions[0].text
 }else if(!access){
  let guest=crypto.randomUUID()
  try{guest=localStorage.getItem('numsphere.guest')||guest;localStorage.setItem('numsphere.guest',guest)}catch{}
  profile.guest=guest
 }
 state=resume?JSON.parse(sessionStorage.getItem(key)):{answers:Array(count).fill(null),boards:Array.from({length:count},()=>[]),started:Date.now(),attempt:crypto.randomUUID()}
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
 $('progress').textContent=state.answers.filter(a=>a!==null).length+' / '+count+' answered'
 $('tabs').replaceChildren()
 for(let i=0;i<count;i++){
  const b=item($('tabs'),'button',(longPaper?label(i):'Q'+label(i))+(state.answers[i]!==null?' ✓':''),()=>render(i))
  b.classList.toggle('active',i===index)
 }
 item($('tabs'),'button','Review',review).classList.toggle('active',index===count)
}
function questionText(i,html=false){
 const limit=x=>html?'<span class="lim">lim<small>x → '+x+'</small></span>':'lim (x → '+x+') '
 const fraction=(n,d)=>html?'<span class="frac"><span>'+n+'</span><span>'+d+'</span></span>':'('+n+') / ('+d+')'
 if(test){
  const [,,prompt,plain]=exam[i]
  if(!html)return [prompt,plain]
  const formula=plain.replace('7/(2x)',fraction('7','2x')).replace('(1/5)',fraction('1','5'))
   .replace('6/x⁵',fraction('6','x⁵')).replace('(x² + 3x³ + 2)/x²',fraction('x² + 3x³ + 2','x²'))
   .replace('((e⁴ˣ + e⁻ˣ)/e²ˣ)',fraction('e⁴ˣ + e⁻ˣ','e²ˣ')).replace('(eˣ/(eˣ − 3))',fraction('eˣ','eˣ − 3'))
   .replace('√(1 − x)','√<span class="root">1 − x</span>')
   .replace(/e([²⁴⁻]?)ˣ/g,(_,n)=>'<i>e</i><sup>'+({'²':'2','⁴':'4','⁻':'−'}[n]||'')+'x</sup>').replace('eʸ','<i>e</i><sup>y</sup>')
   .replace(/∫([₀₁])([¹³⁴])/g,(_,l,u)=>'<span class="bounds">∫<span><sup>'+({'¹':1,'³':3,'⁴':4}[u])+'</sup><sub>'+(l==='₀'?0:1)+'</sub></span></span>')
  return [prompt,formula]
 }
 if(final)return finalQuestion(exam,session25,i,html)
 const [a,b,c,point,factor]=papers[id][i]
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
 if(longPaper)scrollTo(0,0)
 $('heading').textContent='Question '+label(i)+' · '+marks[i]+' marks'
 const [prompt,formula]=questionText(i,true)
 $('prompt').innerHTML=prompt
 $('formula').innerHTML=formula
 $('choices').replaceChildren()
 options(id,i).forEach((value,n)=>{
  const button=item($('choices'),'button',letters[n]+' · '+value.replaceAll(' | ','\n'),()=>{
   state.answers[i]=n;save();navigation();$('clearAnswer').disabled=false
   Array.from($('choices').children).forEach((el,j)=>highlight(el,n===j))
  })
  highlight(button,state.answers[i]===n)
 })
 $('clearAnswer').hidden=!policy.flexible
 $('clearAnswer').disabled=state.answers[i]===null
 $('prev').disabled=i===0
 $('next').textContent=i===count-1?'Review →':'Next →'
 redraw()
}
$('clearAnswer').onclick=()=>{
 if(!policy.flexible||index>=count)return
 state.answers[index]=null
 save();navigation()
 for(const el of $('choices').children)highlight(el,false)
 $('clearAnswer').disabled=true
}
function highlight(el,on){
 el.classList.toggle('active',on);el.setAttribute('aria-pressed',String(on))
}
function review(){
 if(longPaper)scrollTo(0,0)
 finish();index=count;navigation();message()
 $('question').hidden=true;$('review').hidden=false
 $('summary').replaceChildren()
 for(let i=0;i<count;i++)item($('summary'),'p','Question '+label(i)+' · '+selected(i))
 $('submit').disabled=!policy.accepts(state.answers)
 const skipped=state.answers.filter(a=>a===null).length
 $('reviewNote').textContent=policy.flexible
  ? skipped===count?'Choose at least one answer to submit.':(count-skipped)+' answered · '+skipped+' unanswered. Unanswered parts earn 0 marks. Score out of '+total+'.'
  : skipped?'Answer every question before submitting.':''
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
 for(let i=0;i<count;i++){
  c.fillStyle='white';c.fillRect(0,0,1200,1660)
  c.fillStyle='#103465';c.font='bold 38px sans-serif'
  c.fillText('NumSphere · DBM30243 · Numerical Analysis',50,82)
  c.font='32px sans-serif'
  const lines=[title(id),profile.classId?profile.name+' · '+profile.reg:profile.access?'Independent Practice · '+profile.reg:'Independent Practice','Question '+label(i)+' · '+marks[i]+' marks',...questionText(i),'Selected answer: '+selected(i),'Working']
  lines.forEach((line,j)=>c.fillText(line,50,150+j*66,final&&i===14?850:1100))
  if(final&&i===14){
   if(session25){
    c.save();c.translate(920,310);c.scale(.75,.75)
    c.fillStyle='#ccecf6';c.strokeStyle='#103465';c.lineWidth=3
    c.beginPath();c.moveTo(40,180);c.quadraticCurveTo(142,-126,244,180);c.fill()
    c.moveTo(12,180);c.lineTo(284,180);c.moveTo(244,198);c.lineTo(244,8);c.stroke()
    c.font='22px sans-serif';c.fillStyle='#103465';c.fillText('−6',27,205);c.fillText('0',250,205);c.fillText('x',282,174);c.fillText('y',252,22);c.restore()
   }else{
   c.save();c.translate(920,310);c.scale(.75,.75)
   c.fillStyle='#ccecf6';c.beginPath();c.moveTo(70,55);c.quadraticCurveTo(150,311,230,55);c.fill()
   c.strokeStyle='#103465';c.lineWidth=3;c.beginPath();c.moveTo(55,2.5);c.quadraticCurveTo(150,363.5,245,2.5)
   c.moveTo(20,55);c.lineTo(280,55);c.moveTo(150,0);c.lineTo(150,199);c.stroke()
   c.font='22px sans-serif';c.fillStyle='#103465';c.fillText('−2',34,81);c.fillText('2',240,81);c.fillText('x',282,58);c.fillText('y',158,20);c.restore()
   }
  }
  c.save();c.translate(50,610);c.scale(11/12,11/12);paint(c,i);c.restore()
  c.strokeStyle='#a8cce6';c.strokeRect(50,610,1100,880)
  c.fillText('Page '+(i+1)+' of '+count,50,1590)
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
   if(profile.classId||profile.access)throw error
   const {grade}=await import('./lib/mark.mjs')
   result=grade(id,state.answers);offline=true
  }
  clearInterval(timer);message()
  try{sessionStorage.removeItem(key)}catch{}
  $('quiz').hidden=true
  const root=$('results');root.hidden=false
  item(root,'h2','Your score · '+result.score+' / '+total)
  item(root,'small',profile.access?'Independent Practice · Saved to your records':offline?'Local practice only. No submission recorded.':result.receipt?'Sent to your lecturer · Receipt '+result.receipt:'Independent Practice · No answers sent to a lecturer')
  if(profile.access){
   item(root,'a','View my records').href='student.html'
   item(root,'button','Close records',()=>location.replace('./#sessions'))
  }
  result.details.forEach((d,i)=>{
   if(state.answers[i]===null){
    item(root,'h3','Question '+label(i)+' · 0/'+marks[i]+' · Unanswered')
    return
   }
   item(root,'h3','Question '+label(i)+' · '+d.awarded+'/'+marks[i]+' · '+(d.awarded?'Correct':'Incorrect')).className=d.awarded?'ok':'wrong'
   item(root,'div','Your answer: '+selected(i))
   item(root,'p','Answer: '+letters[d.correct]+' · '+options(id,i)[d.correct]+'. '+d.why)
  })
  if(final){
   const guide=item(root,'a','Worked solutions (PDF) ↗')
   guide.href=session25?'FE-2025-2026-Guide.pdf':'FE-2026-2027-Guide.pdf';guide.target='_blank';guide.rel='noopener'
   guide.style.display='block';guide.style.margin='18px 0'
  }
  item(root,'button','Try again',()=>location.reload())
  scrollTo(0,0)
 }catch(error){message(error.message||'Submission failed. Please retry.')}
 finally{$('quiz').inert=false}
}
function updateResume(){
 try{$('resume').hidden=(!$('lecturer').value&&Boolean($('accessNumber').value.trim()))||!sessionStorage.getItem(regularKey)}
 catch{$('resume').hidden=true}
}
$('accessNumber').oninput=updateResume
$('lecturer').onchange=()=>{
 $('accessForm').hidden=Boolean($('lecturer').value)
 updateResume()
 message()
 const lecturer=$('lecturer').value
 $('identity').hidden=!lecturer
 const groups=roster.filter(r=>r.lecturer===lecturer)
 $('group').replaceChildren()
 if(groups.length>1)$('group').add(new Option('Choose your class',''))
 for(const r of groups)$('group').add(new Option(r.group,r.id))
 $('group').disabled=groups.length===1
 loadNames(groups)
}
$('begin').onclick=()=>start(false)
$('resume').onclick=()=>start(true)
$('prev').onclick=()=>render(index-1)
$('next').onclick=()=>index===count-1?review():render(index+1)
$('edit').onclick=()=>render(0)
if(Object.hasOwn(papers,id)){
 $('title').textContent=title(id)
 $('start').hidden=false
 updateResume()
 directory()
}else message('Choose a quiz from the NumSphere dashboard.')
