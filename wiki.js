(function(){"use strict";
var $=function(i){return document.getElementById(i)},artigos=[].slice.call(document.querySelectorAll("article")),capa=$("capa"),busca=$("busca"),achados=$("achados"),voltar=$("voltar"),cartao=$("cartao");
var pilha=[],atual=null,voltando=false;
if("scrollRestoration" in history)history.scrollRestoration="manual";
function sem(s){return s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()}
function mostra(ir){
  var h=decodeURIComponent(location.hash.slice(1))||"inicio";
  if(h==="conteudo"){$("conteudo").scrollIntoView();return}
  var pg=h.split("--")[0],art=artigos.filter(function(a){return a.id===pg})[0];
  if(!art){pg=h="inicio";art=$("inicio")}
  if(atual&&!voltando&&ir)pilha.push(atual);
  var y=voltando?voltando.y:null;voltando=false;
  busca.value="";achados.hidden=true;cartao.hidden=true;
  artigos.forEach(function(a){a.hidden=a!==art});capa.hidden=pg!=="inicio";
  document.title=(pg==="inicio"?"":art.dataset.t+" - ")+"Wiki Batalha de Sangue";
  atual={h:h,y:0};voltar.disabled=!pilha.length;
  [].forEach.call(document.querySelectorAll(".alvo"),function(e){e.classList.remove("alvo")});
  var al=h!==pg&&$(h);
  if(y!==null)scrollTo(0,y);
  else if(al){al.scrollIntoView();al.focus({preventScroll:true});if(al.closest(".glos"))al.classList.add("alvo")}
  else{scrollTo(0,0);if(ir){var t=art.querySelector("h1");t&&t.focus({preventScroll:true})}}
}
addEventListener("scroll",function(){if(atual&&achados.hidden)atual.y=scrollY},{passive:true});
addEventListener("hashchange",function(){mostra(true)});
document.addEventListener("click",function(e){
  var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;
  if(a.getAttribute("href")===(location.hash||"#inicio")){e.preventDefault();mostra(false)}
});
voltar.addEventListener("click",function(){
  if(!achados.hidden){voltando={h:atual.h,y:atual.y};mostra(false);return}
  var p=pilha.pop();if(!p)return;voltando=p;
  if(decodeURIComponent(location.hash.slice(1)||"inicio")===p.h)mostra(true);else location.hash=p.h;
});
/* busca: paginas, partes de pagina e glossario, sem ligar pra acento */
var base=[];
artigos.forEach(function(a){
  if(a.id==="inicio")return;
  if(a.id==="glossario"){[].forEach.call(a.querySelectorAll(".glos>div"),function(d){base.push({h:d.id,t:d.querySelector("dt").textContent,o:"Glossário",x:d.querySelector("dd").textContent.replace(/ Ler mais$/,"")})});return}
  base.push({h:a.id,t:a.dataset.t,o:"Página",x:a.querySelector(".sub").textContent});
  [].forEach.call(a.querySelectorAll(".corpo h2"),function(h){
    if(/--veja$/.test(h.id))return;
    var x=[],n=h.nextElementSibling;while(n&&n.tagName!=="H2"){x.push([].map.call(n.querySelectorAll("p,b,li,td,th,figcaption").length?n.querySelectorAll("p,b,td,th,figcaption,li"):[n],function(q){return q.textContent}).join(" "));n=n.nextElementSibling}
    base.push({h:h.id,t:h.textContent,o:a.dataset.t,x:x.join(" ").replace(/\s+/g," ")});
  });
});
base.forEach(function(b){b.st=sem(b.t);b.sx=sem(b.x)});
function marca(el,txt,q){var i=sem(txt).indexOf(q);if(i<0||sem(txt).length!==txt.length){el.textContent=txt;return}el.append(txt.slice(0,i));var m=document.createElement("mark");m.textContent=txt.slice(i,i+q.length);el.append(m,txt.slice(i+q.length))}
function procura(){
  var q=sem(busca.value.trim());if(q.length<2){if(!achados.hidden){achados.hidden=true;artigos.forEach(function(a){a.hidden=a.id!==atual.h.split("--")[0]});capa.hidden=atual.h.split("--")[0]!=="inicio";scrollTo(0,atual.y);voltar.disabled=!pilha.length}return}
  var ps=q.split(/\s+/),r=base.map(function(b){var n=0;if(!ps.every(function(p){return(b.st+" "+b.sx).indexOf(p)>=0}))return null;
    if(b.st===q)n+=100;else if(b.st.indexOf(q)===0)n+=60;else if(b.st.indexOf(q)>=0)n+=40;if(b.o==="Página")n+=8;if(b.sx.indexOf(q)>=0)n+=5;return{b:b,n:n}}).filter(Boolean).sort(function(a,b){return b.n-a.n}).slice(0,20);
  achados.textContent="";var h=document.createElement("h1");h.textContent="Busca";achados.append(h);
  var s=document.createElement("p");s.className="sub";s.textContent=r.length?(r.length===1?"1 resultado":r.length+" resultados")+" pra “"+busca.value.trim()+"”":"Nada com “"+busca.value.trim()+"” por aqui. Tente outra palavra ou abra o Glossário.";achados.append(s);
  var u=document.createElement("ul");r.forEach(function(o){var b=o.b,li=document.createElement("li"),a=document.createElement("a"),t=document.createElement("b"),c=document.createElement("small"),x=document.createElement("span");
    a.href="#"+b.h;marca(t,b.t,q);c.textContent=b.o;var i=Math.max(0,b.sx.indexOf(ps[0])-50);if(i)i=b.x.indexOf(" ",i)+1;var tr=b.x.slice(i,i+130);if(i+130<b.x.length)tr=tr.replace(/\s\S*$/,"")+"…";marca(x,(i?"…":"")+tr,q);a.append(t,c,x);li.append(a);u.append(li)});
  achados.append(u);if(!r.length){var g=document.createElement("p"),l=document.createElement("a");l.href="#glossario";l.textContent="Abrir o Glossário";g.append(l);achados.append(g)}
  var antes=achados.hidden;achados.hidden=false;artigos.forEach(function(a){a.hidden=true});capa.hidden=true;voltar.disabled=false;cartao.hidden=true;if(antes)scrollTo(0,0);
}
busca.addEventListener("input",procura);
$("fbusca").addEventListener("submit",function(e){e.preventDefault();procura();var a=achados.querySelector("a");if(!achados.hidden&&a)a.focus()});
/* cartao com a definicao, so com mouse ou teclado */
var glos={};[].forEach.call(document.querySelectorAll(".glos>div"),function(d){glos[d.id.split("--")[1]]=[d.querySelector("dt").textContent,d.querySelector("dd").textContent.replace(/ Ler mais$/,"")]});
function abre(a){var g=glos[a.dataset.g];if(!g)return;cartao.textContent="";var b=document.createElement("b");b.textContent=g[0];cartao.append(b,g[1]);cartao.hidden=false;
  var r=a.getClientRects()[0],x=Math.max(8,Math.min(r.left,document.documentElement.clientWidth-298)),y=r.bottom+8;if(y+cartao.offsetHeight>innerHeight)y=r.top-cartao.offsetHeight-8;cartao.style.left=x+scrollX+"px";cartao.style.top=y+scrollY+"px"}
var mouse=matchMedia("(hover:hover)").matches;
document.addEventListener("mouseover",function(e){var a=mouse&&e.target.closest("a[data-g]");if(a)abre(a);else cartao.hidden=true});
document.addEventListener("focusin",function(e){var a=e.target.closest("a[data-g]");if(a&&a.matches(":focus-visible"))abre(a);else cartao.hidden=true});
document.addEventListener("keydown",function(e){if(e.key==="Escape")cartao.hidden=true});
mostra(false);
})();
