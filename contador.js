/* contador de visitas (GoatCounter, sem cookies): cada pagina da Wiki conta separada, pelo # do endereco */
(function(){"use strict";
function pagina(){
  var h;try{h=decodeURIComponent(location.hash.slice(1))}catch(e){h=""}
  h=(h||"inicio").split("--")[0];var a=document.getElementById(h);
  return a&&a.tagName==="ARTICLE"?h:"inicio";
}
var atual=pagina(),gc=window.goatcounter=window.goatcounter||{};
gc.path=function(){return"/wiki/"+atual};
addEventListener("hashchange",function(){
  if(location.hash==="#conteudo")return;
  var p=pagina();if(p===atual)return;
  atual=p;if(gc.count)gc.count({referrer:""});
});
})();
