/* Portfolio Emanuele Campanini: script condiviso (funziona anche aprendo i file con doppio clic) */
(function(){
  var root = document.documentElement;
  var BASE = root.getAttribute('data-base') || '';

  /* ---------- lingua ---------- */
  function getLang(){ try{ return localStorage.getItem('ec-lang') || 'en'; }catch(e){ return 'it'; } }
  function setLang(l){
    root.setAttribute('data-lang', l); root.lang = l;
    try{ localStorage.setItem('ec-lang', l); }catch(e){}
    document.querySelectorAll('.lang button').forEach(function(b){ b.classList.toggle('on', b.dataset.set === l); });
    var t = document.querySelector('meta[name="title-'+l+'"]'); if(t) document.title = t.content;
    document.dispatchEvent(new CustomEvent('langchange', {detail:l}));
  }
  window.EC = { lang:getLang, setLang:setLang, t:function(it,en){ return getLang()==='en'?en:it; } };
  setLang(getLang());
  document.addEventListener('click', function(e){
    var b = e.target.closest('.lang button'); if(b) setLang(b.dataset.set);
  });

  /* ---------- luce che segue il cursore ---------- */
  var glow = document.createElement('div'); glow.className = 'glow'; document.body.appendChild(glow);
  var gx=-600, gy=-600, tx=-600, ty=-600;
  window.addEventListener('pointermove', function(e){ tx=e.clientX; ty=e.clientY; });
  (function loop(){ gx+=(tx-gx)*.12; gy+=(ty-gy)*.12; glow.style.left=gx+'px'; glow.style.top=gy+'px'; requestAnimationFrame(loop); })();

  /* ---------- barra di avanzamento + nav ---------- */
  var bar = document.createElement('div'); bar.className='progress'; document.body.appendChild(bar);
  var nav = document.querySelector('.nav');
  function onScroll(){
    var h = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (h>0 ? scrollY/h*100 : 0) + '%';
    if(nav) nav.classList.toggle('solid', scrollY > 40);
  }
  addEventListener('scroll', onScroll, {passive:true}); onScroll();

  /* ---------- comparsa allo scroll + contatori ---------- */
  function countUp(el){
    var to = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1]||'').length, t0=null, dur=1600;
    function step(ts){ if(!t0) t0=ts; var p=Math.min((ts-t0)/dur,1), e=1-Math.pow(1-p,4);
      el.textContent = (to*e).toFixed(dec); if(p<1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  var io = new IntersectionObserver(function(es){
    es.forEach(function(en){
      if(!en.isIntersecting) return;
      en.target.classList.add('in');
      en.target.querySelectorAll('[data-count]').forEach(countUp);
      io.unobserve(en.target);
    });
  }, {threshold:.18});
  document.querySelectorAll('.rv, .kpi').forEach(function(el){ io.observe(el); });

  /* ---------- inclinazione 3D delle card ---------- */
  document.querySelectorAll('[data-tilt]').forEach(function(c){
    c.addEventListener('pointermove', function(e){
      var r=c.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
      c.style.transform='rotateY('+(x*8)+'deg) rotateX('+(-y*8)+'deg) translateZ(0)';
    });
    c.addEventListener('pointerleave', function(){ c.style.transform=''; });
  });

  /* ---------- toast ---------- */
  var toast = document.createElement('div'); toast.className='toast'; document.body.appendChild(toast);
  window.EC.toast = function(msg){ toast.textContent=msg; toast.classList.add('show'); clearTimeout(toast._t); toast._t=setTimeout(function(){ toast.classList.remove('show'); },2200); };
  document.addEventListener('click', function(e){
    var c = e.target.closest('[data-copy]'); if(!c) return;
    e.preventDefault();
    var v=c.dataset.copy;
    (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function(){
      EC.toast(EC.t('Email copiata negli appunti','Email copied to clipboard'));
    }).catch(function(){ location.href='mailto:'+v; });
  });

  /* ---------- palette comandi (Ctrl/Cmd + K oppure /) ---------- */
  var CMDS = [
    {it:'Home',en:'Home',k:'↵',go:BASE+'index.html#top'},
    {it:'Chi sono',en:'About',k:'',go:BASE+'index.html#chi'},
    {it:'Numeri',en:'Numbers',k:'',go:BASE+'index.html#numeri'},
    {it:'Percorso',en:'Experience',k:'',go:BASE+'index.html#percorso'},
    {it:'Case study',en:'Case studies',k:'',go:BASE+'index.html#progetti'},
    {it:'Caso: Digital twin per la robotica',en:'Case: Robotics digital twin',k:'01',go:BASE+'casi/digital-twin.html'},
    {it:'Caso: App per il viaggio incentive',en:'Case: Incentive-trip app',k:'02',go:BASE+'casi/app-incentive.html'},
    {it:'Caso: Milano Cortina 2026',en:'Case: Milano Cortina 2026',k:'03',go:BASE+'casi/milano-cortina.html'},
    {it:'Caso: Cvent + Veeva nel farmaceutico',en:'Case: Cvent + Veeva in pharma',k:'04',go:BASE+'casi/cvent-veeva.html'},
    {it:'Caso: Convention e spillette',en:'Case: Convention and pins',k:'05',go:BASE+'casi/convention-spillette.html'},
    {it:'Competenze',en:'Skills',k:'',go:BASE+'index.html#competenze'},
    {it:'Scarica il CV (PDF)',en:'Download CV (PDF)',k:'PDF',fn:function(){ location.href = BASE+'cv/CV_Emanuele_Campanini_'+(EC.lang()==='en'?'EN':'IT')+'.pdf'; }},
    {it:'Stampa questa pagina come CV',en:'Print this page as a CV',k:'⌘P',fn:function(){ window.print(); }},
    {it:'Copia email',en:'Copy email',k:'@',fn:function(){ document.querySelector('[data-copy]') && document.querySelector('[data-copy]').click(); }},
    {it:'Switch to English',en:'Passa all\'italiano',k:'EN/IT',fn:function(){ setLang(EC.lang()==='en'?'it':'en'); }},
    {it:'Contatti',en:'Contact',k:'',go:BASE+'index.html#contatti'}
  ];
  var bg = document.createElement('div'); bg.className='pal-bg';
  bg.innerHTML = '<div class="pal"><input type="text" spellcheck="false"><ul></ul></div>';
  document.body.appendChild(bg);
  var inp = bg.querySelector('input'), ul = bg.querySelector('ul'), sel=0, list=[];
  function render(){
    var q = inp.value.toLowerCase(), l=EC.lang();
    list = CMDS.filter(function(c){ return (c.it+' '+c.en).toLowerCase().indexOf(q)>-1; });
    sel = Math.min(sel, Math.max(list.length-1,0));
    ul.innerHTML = list.map(function(c,i){ return '<li class="'+(i===sel?'sel':'')+'" data-i="'+i+'"><span>'+c[l]+'</span><small>'+c.k+'</small></li>'; }).join('');
    inp.placeholder = EC.t('Dove vuoi andare? Scrivi per cercare…','Where to? Type to search…');
  }
  function run(c){ close(); if(!c) return; if(c.fn) c.fn(); else location.href=c.go; }
  function open(){ bg.classList.add('open'); inp.value=''; sel=0; render(); setTimeout(function(){ inp.focus(); },10); }
  function close(){ bg.classList.remove('open'); }
  window.EC.palette = open;
  inp.addEventListener('input', function(){ sel=0; render(); });
  ul.addEventListener('click', function(e){ var li=e.target.closest('li'); if(li) run(list[+li.dataset.i]); });
  bg.addEventListener('click', function(e){ if(e.target===bg) close(); });
  document.addEventListener('keydown', function(e){
    var typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName) && document.activeElement!==inp;
    if((e.key==='k' && (e.ctrlKey||e.metaKey)) || (e.key==='/' && !typing && !bg.classList.contains('open'))){ e.preventDefault(); open(); return; }
    if(!bg.classList.contains('open')) return;
    if(e.key==='Escape') close();
    if(e.key==='ArrowDown'){ sel=Math.min(sel+1,list.length-1); render(); e.preventDefault(); }
    if(e.key==='ArrowUp'){ sel=Math.max(sel-1,0); render(); e.preventDefault(); }
    if(e.key==='Enter') run(list[sel]);
  });
  document.querySelectorAll('[data-palette]').forEach(function(b){ b.addEventListener('click', open); });
  document.addEventListener('langchange', function(){ if(bg.classList.contains('open')) render(); });

  /* ---------- indice laterale nei case study ---------- */
  var toc = document.querySelectorAll('.toc a');
  if(toc.length){
    var secs = Array.prototype.map.call(toc, function(a){ return document.querySelector(a.getAttribute('href')); });
    addEventListener('scroll', function(){
      var cur = 0; secs.forEach(function(s,i){ if(s && s.getBoundingClientRect().top < innerHeight*.4) cur=i; });
      toc.forEach(function(a,i){ a.classList.toggle('on', i===cur); });
    }, {passive:true});
  }
})();
