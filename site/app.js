(function(){
  var C = window.SANTOGOLE || {};
  var $ = function(s,r){return (r||document).querySelector(s)};
  var $$ = function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};

  // ---------- Links a partir do config ----------
  var wpp = (C.whatsapp||"").replace(/\D/g,"");
  var wppUrl = wpp ? "https://wa.me/"+wpp : "";
  var wppReserva = wpp ? wppUrl+"?text="+encodeURIComponent(C.whatsappMensagemReserva||"") : "";
  var mapa = {
    instagram:C.instagram, facebook:C.facebook, whatsapp:wppUrl,
    "whatsapp-reserva":wppReserva, reservas:C.reservasUrl, maps:C.maps
  };
  $$("[data-link]").forEach(function(a){
    var url = mapa[a.getAttribute("data-link")];
    if(url){ a.href = url; return; }
    // Dado a confirmar: botão visível, mas sem destino inventado
    a.removeAttribute("href");
    a.setAttribute("role","link");
    a.setAttribute("aria-disabled","true");
    a.textContent += " (a confirmar)";
  });
  $$("[data-txt]").forEach(function(el){ el.textContent = C[el.getAttribute("data-txt")] || ""; });
  $("#ano").textContent = new Date().getFullYear();

  var faltam = [];
  if(!C.reservasUrl) faltam.push("link de reservas");
  if(!wpp) faltam.push("número de WhatsApp");
  var av = $("#avisoReservas");
  if(faltam.length){ av.hidden = false; av.textContent = "A confirmar com a casa: " + faltam.join(" e ") + ". O Instagram da casa já está ativo."; }

  // ---------- Formulário: nunca finge envio ----------
  $("#formCurriculo").addEventListener("submit",function(e){
    e.preventDefault();
    var f = e.target, aviso = $("#avisoForm");
    if(!f.nome.value.trim() || !f.tel.value.trim()){ aviso.textContent = "Preencha nome e telefone."; return; }
    var texto = "Currículo / Trabalhe conosco\nNome: "+f.nome.value+"\nTelefone: "+f.tel.value+"\nÁrea: "+f.area.value+"\n"+f.msg.value;
    if(C.curriculoEmail){
      location.href = "mailto:"+C.curriculoEmail+"?subject="+encodeURIComponent("Trabalhe conosco")+"&body="+encodeURIComponent(texto);
      aviso.textContent = "Abrimos seu e-mail para você concluir o envio.";
    } else if(C.curriculoWhatsapp && wpp){
      window.open(wppUrl+"?text="+encodeURIComponent(texto),"_blank","noopener");
      aviso.textContent = "Abrimos o WhatsApp para você concluir o envio.";
    } else {
      aviso.textContent = "Nada foi enviado: o destino dos currículos ainda está a confirmar com a casa.";
    }
  });

  // ---------- Abertura com vídeo controlado pela rolagem ----------
  var root = document.documentElement;
  var ab = $("#abertura"), v = $("#heroVideo"), fin = $("#final"), seta = $("#rolar");
  var reduz = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function estatico(){
    root.classList.add("estatico");
    $("#heroPoster").hidden = false;
  }
  if(reduz || !v){ estatico(); return; }

  var pronto = false, atual = -1, ticking = false;
  v.addEventListener("error", estatico, true);
  var t = setTimeout(function(){ if(!pronto) estatico(); }, 8000);

  function progresso(){
    var max = ab.offsetHeight - window.innerHeight;
    var y = -ab.getBoundingClientRect().top;
    return Math.min(1, Math.max(0, max>0 ? y/max : 0));
  }
  function aplica(){
    ticking = false;
    var p = progresso();
    fin.classList.toggle("on", p > 0.88);
    seta.classList.toggle("some", p > 0.02);
    if(!pronto || !v.duration) return;
    var tempo = p * v.duration * 0.999;
    if(Math.abs(tempo - atual) > 0.01){
      atual = tempo;
      try{ v.currentTime = tempo; }catch(e){}
    }
  }
  function pede(){ if(!ticking){ ticking = true; requestAnimationFrame(aplica); } }
  v.addEventListener("seeked", function(){ if(Math.abs(v.currentTime-atual)>0.5){ atual=-1; pede(); } });
  addEventListener("scroll", pede, {passive:true});
  addEventListener("resize", pede);

  function iniciar(){
    if(pronto) return;
    pronto = true; clearTimeout(t);
    // iOS: "destrava" o vídeo com play/pause antes de controlar o currentTime
    var pr = v.play();
    if(pr && pr.then){ pr.then(function(){ v.pause(); atual = -1; pede(); }, function(){ atual = -1; pede(); }); }
    else { v.pause(); pede(); }
  }
  if(v.readyState >= 2) iniciar(); else v.addEventListener("loadeddata", iniciar);
  addEventListener("touchstart", function(){ if(!pronto && v.readyState>=1) iniciar(); }, {once:true, passive:true});
  aplica();
})();
