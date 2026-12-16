if(new URLSearchParams(location.search).get('set')==='fe25-1'){
 for(const link of document.links){
  if(link.origin!==location.origin)continue
  if(link.getAttribute('href')==='../quiz.html?set=fe26-1' ||
     link.pathname.startsWith(new URL('.',location.href).pathname) && link.pathname.endsWith('.html')){
   link.search='?set=fe25-1'
  }
 }
}
const slot=document.getElementById('practiceLink')
if(slot){
 const session=new URLSearchParams(location.search).get('set')==='fe25-1'?'fe25-1':'fe26-1'
 const topic=location.pathname.split('/').pop().match(/^q([1-4])-/)?.[1]
 const link=document.createElement('a')
 link.href='../student.html?mode=final&set='+session
 link.textContent='Final Exam diagnosis'
 link.style.cssText='display:inline-block;margin:6px;padding:10px 14px;border-radius:12px;background:#006862;color:white;font:600 15px system-ui'
 if(topic){
  import('../lib/final.mjs').then(({finals})=>{
   const part=document.createElement('select')
   part.setAttribute('aria-label','Final Exam part')
   part.style.cssText='padding:9px;border-radius:10px;margin-left:6px;font:16px system-ui;color:#10396d'
   for(const [label] of finals[session])if(label.startsWith(topic))part.add(new Option(label,label))
   const base=link.href+'&play=1'
   part.onchange=()=>{link.href=base+'&part='+encodeURIComponent(part.value)}
   part.onchange()
   link.textContent='Start Practice'
   slot.prepend(part)
  })
 }
 slot.append(link)
}
