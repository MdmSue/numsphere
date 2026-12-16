if(new URLSearchParams(location.search).get('set')==='fe25-1'){
 for(const link of document.links){
  if(link.origin!==location.origin)continue
  if(link.getAttribute('href')==='../quiz.html?set=fe26-1' ||
     link.pathname.startsWith(new URL('.',location.href).pathname) && link.pathname.endsWith('.html')){
   link.search='?set=fe25-1'
  }
 }
}
