(function(){
  var $=function(s){return document.querySelector(s)};
  addEventListener("load",function(){setTimeout(function(){$("#abre").classList.add("foi")},900)});
  setTimeout(function(){$("#abre").classList.add("foi")},3500);

  var topo=$("#topo");
  // revelações
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("on");io.unobserve(e.target)}})},{threshold:.18});
  document.querySelectorAll(".rv").forEach(function(el){io.observe(el)});

  // vídeo controlado pela rolagem (carregado como blob para permitir seek)
  var v=$("#vid"),palco=$("#palco"),ab=$("#abertura"),pronto=false,alvo=0;
  fetch("assets/hero/santogole-hero.mp4?v=20261227").then(function(r){return r.blob()}).then(function(b){v.src=URL.createObjectURL(b)}).catch(function(){v.src="assets/hero/santogole-hero.mp4?v=20261227"});
  v.addEventListener("loadeddata",function(){pronto=true;palco.classList.add("vivo");var p=v.play();if(p&&p.then)p.then(function(){v.pause()},function(){})});

  var c1=$("#cena1"),c2=$("#cena2"),c3=$("#cena3"),desca=$("#desca"),tr=$("#trilho"),cont=$("#cont");
  function cena(el,on,antes){el.classList.toggle("fora",!on&&!antes);el.classList.toggle("espera",!on&&antes)}
  var pars=[].slice.call(document.querySelectorAll("[data-par]"));
  function quadro(){
    var max=ab.offsetHeight-innerHeight, p=Math.min(1,Math.max(0,-ab.getBoundingClientRect().top/max));
    if(pronto&&v.duration){alvo=p*v.duration*.999; if(Math.abs(v.currentTime-alvo)>.02 && !v.seeking) v.currentTime=alvo}
    cena(c1,p<.18,false); cena(c2,p>.3&&p<.62,p<=.3); cena(c3,p>.8,p<=.8);
    desca.style.opacity=p>.03?0:1; tr.style.transform="scaleX("+p+")"; cont.textContent="0"+(p<.3?1:p<.8?2:3);
    topo.classList.toggle("solido",scrollY>innerHeight*.5);
    pars.forEach(function(img){var r=img.parentElement.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){var k=(r.top+r.height/2-innerHeight/2)/innerHeight;img.style.setProperty("--py",(k*-100*img.dataset.par)+"px")}});
    requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);

  var WA="https://wa.me/5511982376595?text=";
  function abrir(msg){var u=WA+encodeURIComponent(msg);var w=window.open(u,"_blank","noopener");if(!w)location.href=u}
  function val(id){return $(id).value.trim()}
  $("#ano").textContent=new Date().getFullYear();

  $("#form").addEventListener("submit",function(e){
    e.preventDefault();
    var d=val("#data").split("-").reverse().join("/");
    abrir("Olá, Santo Gole! Gostaria de reservar uma mesa.\nNome: "+val("#nome")+"\nData: "+d+"\nHorário: "+val("#hora")+"\nPessoas: "+val("#pes"));
  });
  $("#formtrab").addEventListener("submit",function(e){
    e.preventDefault();
    abrir("Olá, Santo Gole! Tenho interesse em trabalhar na casa.\nNome: "+val("#tnome")+"\nFunção desejada: "+val("#tfunc")+"\nTelefone/WhatsApp: "+val("#ttel")+(val("#tmsg")?"\nMensagem: "+val("#tmsg"):""));
  });
  document.querySelectorAll("[data-prod]").forEach(function(b){b.addEventListener("click",function(){
    var ent=b.dataset.ent==="retirar"?"retirar no bar":"receber pelo correio";
    abrir("Olá, Santo Gole! Tenho interesse em comprar: "+b.dataset.prod+" personalizado com o logo Santo Gole.\nGostaria de "+ent+". Podem me passar valores e disponibilidade?");
  })});
})();
