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
 const left=Math.ceil((state.started+(test?3600000:final?7200000:900000)-Date.now())/1000)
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
const figure25=`<svg viewBox="0 0 300 215" role="img" aria-label="Figure 3(c). Area under the parabola from −6 to 0 above the x-axis.">
 <path d="M40 180 Q142 -126 244 180Z" fill="#b5edf5" stroke="#103465" stroke-width="2"/>
 <path d="M12 180H284 M244 198V8" stroke="#103465" stroke-width="2"/>
 <g font-size="16" fill="#103465"><text x="29" y="201">−6</text><text x="248" y="201">0</text><text x="282" y="174">x</text><text x="252" y="20">y</text></g></svg>`
const figure=`<svg viewBox="0 0 300 215" role="img" aria-label="Figure 3(c). Shaded region above the parabola between x = −2 and x = 2, below the x-axis">
<path d="M70 55 Q150 311 230 55Z" fill="#83e1df"/>
<path d="M55 2.5 Q150 363.5 245 2.5" fill="none" stroke="#104677" stroke-width="2.5"/>
<path d="M20 55H280l-6 -4m6 4-6 4M150 199V7l-4 6m4-6 4 6" stroke="#123558" fill="none"/>
<g font-size="15" fill="#103465"><text x="45" y="74">−2</text><text x="234" y="74">2</text><text x="155" y="187">−4</text><text x="283" y="60">x</text><text x="159" y="14">y</text><text x="112" y="212">Figure 3(c)</text></g></svg>`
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
 if(final){
  const [, ,prompt,plain]=exam[i]
  if(!html)return [prompt,plain]
  if(session25 && i<5){
   const group=(a,b)=>'<span class="grouped"><span>(</span>'+fraction(a,b)+'<span>)</span></span>'
   return [prompt,limit(['3','4','5','−∞','+∞'][i])+['4x²','(x² − 3)',group('2x² − 3','x − 2'),'3x²(x + 5)',group('6x + 5','x + 3')][i]]
  }
  const fractions=[['x² − 7x + 10','x − 5'],['x − 3','√<span class="root">x + 6</span> − 3'],['7x² + 1','x² + 2x − 3']]
  if(i<5){
   const arg=i===0?'5(x³ − 7)':i===1?'⁵√<span class="root">8x²</span>':'<span class="grouped"><span>(</span>'+fraction(...fractions[i-2])+'<span>)</span></span>'
   return [prompt,limit(['3','−2','5','3','∞'][i])+arg]
  }
  const formula=plain.replace('3/x²',fraction('3','x²')).replace('√(2x + 3)','√<span class="root">2x + 3</span>').replace(/e([²³]?)ˣ/g,(_,n)=>'<i>e</i><sup>'+(n==='²'?'2':n?'3':'')+'x</sup>')
  return [prompt,formula+(i===14?(session25?figure25:figure):'')]
 }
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
  const lines=[title(id),profile.classId?profile.name+' · '+profile.reg:'Independent Practice','Question '+label(i)+' · '+marks[i]+' marks',...questionText(i),'Selected answer: '+selected(i),'Working']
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
   if(profile.classId)throw error
   const {grade}=await import('./lib/mark.mjs')
   result=grade(id,state.answers);offline=true
  }
  clearInterval(timer);message()
  try{sessionStorage.removeItem(key)}catch{}
  $('quiz').hidden=true
  const root=$('results');root.hidden=false
  item(root,'h2','Your score · '+result.score+' / '+total)
  item(root,'small',offline?'Local practice only. No submission recorded.':result.receipt?'Sent to your lecturer · Receipt '+result.receipt:'Independent Practice · No answers sent to a lecturer')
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
$('next').onclick=()=>index===count-1?review():render(index+1)
$('edit').onclick=()=>render(0)
if(Object.hasOwn(papers,id)){
 $('title').textContent=title(id)
 $('start').hidden=false
 try{$('resume').hidden=!sessionStorage.getItem(key)}catch{}
 directory()
}else message('Choose a quiz from the NumSphere dashboard.')
