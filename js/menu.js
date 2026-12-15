/* ============================================================
   IN PIAZZA — pagina MENU: comportamento
   (hamburger, menu a tendina e recensioni sono in js/overlay.js; i piatti in menu-render.js)
   Qui dentro:
     1. header che si restringe scorrendo + schede delle categorie con la lineetta
        dorata, sfondo dell'header che cambia con la categoria, barra laterale desktop
     2. apparizione dolce di foto e testi quando entrano nello schermo
     3. caricamento "pigro" di sfondi e foto-divisori (solo quando stanno per servire)
     4. il link "Chi Siamo" dentro il cartiglio della piovra (solo telefono)
   ============================================================ */
(function(){
  'use strict';

  var HERO_CMP     = 62;                   /* deve combaciare con --hero-cmp */
  var LOGO_EXP     = 120;                  /* altezza delle scritte del logo a banner espanso: deve combaciare con --logo-h in menu.css */
  var LOGO_CMP     = 38;                   /* e a barra compatta */
  var header      = document.getElementById('header');
  var bar         = document.getElementById('header-bar');
  var hero        = header.querySelector('.header__hero');
  var heroBg      = bar.querySelector('.hero__bg');
  var heroSun     = bar.querySelector('.hero__sun');
  var heroSky     = bar.querySelector('.hero__sky');
  var logoMark    = bar.querySelector('.logo-mark');
  var heroH = 0, range = 1, logoBase = 1, logoMax = 0;   /* misure dell'intestazione, aggiornate da measure() */
  /* Se il browser sa legare le animazioni allo scorrimento (stessa condizione del @supports in css/menu.css) il
     movimento dell'intestazione lo fa il CSS; qui sotto resta solo per gli altri browser. */
  var cssDriven = !!(window.CSS && CSS.supports && CSS.supports('animation-timeline', 'scroll()'));
  var cssOk = false, cssBad = 0;     /* controllo di sicurezza: l'animazione CSS risponde davvero allo scorrimento? */
  var desktopBar  = document.querySelector('.desktop-bar');
  var progressBar = document.querySelector('.desktop-bar__progress');
  var tabsNav     = document.getElementById('tabs');
  var tabs        = Array.prototype.slice.call(tabsNav.querySelectorAll('.tab'));
  var sideLinks   = Array.prototype.slice.call(document.querySelectorAll('.side-link'));
  var ink         = tabsNav.querySelector('.tabs__ink');
  var sections    = Array.prototype.slice.call(document.querySelectorAll('.category'));
  var current     = null;
  var reduceMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches:false };
  function smooth(){ return reduceMotion.matches ? 'auto' : 'smooth'; }

  /* altezza barra sticky attualmente visibile -> scroll-margin delle sezioni
     (così i titoli non finiscono sotto la barra). Su desktop è la barra fissa, non l'header mobile. */
  function setSizes(){
    var h = (desktopBar && desktopBar.offsetHeight) ? desktopBar.offsetHeight : (HERO_CMP + tabsNav.offsetHeight);
    document.documentElement.style.setProperty('--stick-h', h + 'px');
  }

  /* misure dell'intestazione espansa. A schermo largo (desktop) l'intestazione mobile è nascosta: heroH resta 0 e
     non si anima niente. Il banner scorre con la pagina per "range" px (altezza espansa - barra compatta). */
  function measure(){
    heroH    = hero.offsetHeight;
    range    = Math.max(1, heroH - HERO_CMP);
    logoBase = logoMark.offsetHeight || LOGO_EXP;
    logoMax  = document.documentElement.clientWidth * 0.33;   /* come in css/base.css: le scritte non superano il 33% della larghezza */
    if(cssDriven && heroH){                                    /* valori finali dell'animazione CSS, dalle misure vere */
      var logoEnd = LOGO_CMP / logoBase;                       /* scala delle scritte a barra compatta */
      var logoStart = Math.max(0, (LOGO_EXP - logoMax) / (LOGO_EXP - LOGO_CMP)) * range;   /* schermi stretti: le scritte partono già al massimo consentito */
      bar.style.setProperty('--hdr-range', range + 'px');
      bar.style.setProperty('--hdr-end', HERO_CMP / heroH);
      bar.style.setProperty('--logo-k', logoEnd);
      bar.style.setProperty('--logo-start', logoStart + 'px');
    }
  }

  function updateInk(tab){
    if(!tab) return;
    var range = document.createRange();
    range.selectNodeContents(tab);
    var r = range.getBoundingClientRect();
    var base = tabsNav.getBoundingClientRect();
    ink.style.width = r.width + 'px';
    ink.style.transform = 'translateX(' + (r.left - base.left) + 'px)';
  }
  function activeTabEl(){
    for(var i=0;i<tabs.length;i++){ if(tabs[i].classList.contains('is-active')) return tabs[i]; }
    return tabs[0];
  }
  function setActive(id){
    if(id === current) return;
    current = id;
    var active = null;
    tabs.forEach(function(t){
      var on = t.dataset.target === id;
      t.classList.toggle('is-active', on);
      if(on) active = t;
    });
    sideLinks.forEach(function(l){ l.classList.toggle('is-active', l.dataset.target === id); });
    updateInk(active);
    header.dataset.cat = id;              /* sfondo del banner dinamico */
    bar.dataset.cat = id;
  }

  function onScroll(){
    /* 1. letture (layout) — tutte insieme, prima di qualunque scrittura: così il browser
       non deve ricalcolare il layout in modo sincrono a ogni frame di scroll */
    var y = window.scrollY;
    /* scroll-spy: sezione sotto al bordo inferiore della barra sticky attualmente visibile
       (header mobile o barra desktop: quella nascosta ha bottom=0, quindi "||" prende
       sempre quella giusta). */
    var barBottom = header.getBoundingClientRect().bottom || (desktopBar ? desktopBar.getBoundingClientRect().bottom : 0);
    var line = y + barBottom + 16;
    var id = sections[0].id;
    for(var i=0;i<sections.length;i++){ if(sections[i].offsetTop <= line) id = sections[i].id; }
    var max = progressBar ? document.documentElement.scrollHeight - window.innerHeight : 0;

    /* 2. scritture */
    /* intestazione: p va da 0 (espansa) a 1 (compatta) mentre il banner esce dallo schermo.
       Si muovono solo sfondo, sole, skyline e logo, con transform e opacity: la pagina non viene
       ricalcolata a ogni passo. Nei browser con animation-timeline lo fa il CSS (cssDriven) e qui si toglie
       di mezzo: il JS arrivava a ondate e il logo scattava; qui resta solo is-compact, e il movimento a mano
       per i browser vecchi. */
    var p = Math.min(1, Math.max(0, y / range));
    /* Controllo di sicurezza (non posso provare ogni versione di Safari): se il browser dice di saper fare le animazioni
       legate allo scorrimento ma lo sfondo non è alla scala attesa per 3 volte di fila, si torna al movimento a mano. */
    if(heroH && cssDriven && !cssOk && y > 8){
      var m = getComputedStyle(heroBg).transform, d = 1;
      if(m && m !== 'none'){ var a = m.replace(/^matrix(3d)?\(|\)$/g, '').split(','); d = parseFloat(a[a.length > 6 ? 5 : 3]); }
      if(Math.abs(d - (1 - (range / heroH) * p)) < 0.05){ cssOk = true; }
      else if(++cssBad >= 3){ cssDriven = false; document.documentElement.classList.add('no-sda'); }
    }
    if(heroH && !cssDriven){
      var s = 1 - (range / heroH) * p;                                  /* altezza attuale del banner / altezza piena */
      heroBg.style.transform  = 'scaleY(' + s + ')';
      heroSky.style.transform = 'translateY(' + (-range * p) + 'px) scaleY(' + s + ')';
      heroSky.style.opacity   = 0.5 * (1 - p);
      heroSun.style.transform = 'translateY(' + (-0.28 * range * p) + 'px)';
      heroSun.style.opacity   = 1 - p;
      var lh = Math.min(LOGO_EXP - (LOGO_EXP - LOGO_CMP) * p, logoMax);   /* altezza delle scritte in questo momento */
      logoMark.style.transform = 'translateY(' + ((range / 2) * (1 - p)) + 'px) scale(' + (lh / logoBase) + ')';
      logoMark.style.setProperty('--logo-orn-op', Math.max(0, 1 - p * 3));   /* gli abbellimenti svaniscono nel primo terzo */
    }
    /* is-compact solo a fine corsa (ombra sotto le schede) */
    header.classList.toggle('is-compact', p >= 1);
    setActive(id);
    /* filo di lettura nella barra desktop: quanto manca alla fine del menu */
    if(progressBar){
      var pct = max > 0 ? Math.min(1, Math.max(0, y / max)) * 100 : 0;
      progressBar.style.width = pct + '%';
    }
  }

  var ticking = false;
  function onScrollRaf(){ if(ticking) return; ticking = true; requestAnimationFrame(function(){ onScroll(); ticking = false; }); }

  /* click tab -> scroll fluido (scroll-margin-top fa atterrare sotto l'header compatto) */
  tabs.forEach(function(tab){
    tab.addEventListener('click', function(e){
      e.preventDefault();
      var sec = document.getElementById(tab.dataset.target);
      if(sec) sec.scrollIntoView({ behavior:smooth(), block:'start' });
    });
  });

  /* click sidebar (solo desktop, ma innocuo anche se presente nel DOM su
     mobile): le voci scrollano alla categoria come le tab. */
  sideLinks.forEach(function(link){
    link.addEventListener('click', function(e){
      e.preventDefault();
      var sec = document.getElementById(link.dataset.target);
      if(sec) sec.scrollIntoView({ behavior:smooth(), block:'start' });
    });
  });

  /* reveal */
  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in-view'); io.unobserve(en.target); } });
    }, { rootMargin:'0px 0px -8% 0px', threshold:0.12 });
    document.querySelectorAll('.plate-block, .text-block, .cat-head').forEach(function(el){ io.observe(el); });
  } else {
    document.querySelectorAll('.plate-block, .text-block, .cat-head').forEach(function(el){ el.classList.add('in-view'); });
  }

  /* ombra delle foto: Safari su iPhone la taglia a riquadro (ai bordi del blocco) se il blocco non è un livello a sé.
     I piatti vicini allo schermo prendono .is-near (will-change:filter, css/menu.css) e l'ombra viene giusta;
     quando sono lontani la classe si toglie, così i livelli non occupano memoria su tutta la pagina. */
  if('IntersectionObserver' in window){
    var nearIo = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ en.target.classList.toggle('is-near', en.isIntersecting); });
    }, { rootMargin:'60% 0px 60% 0px' });
    document.querySelectorAll('.plate-block--photo').forEach(function(el){ nearIo.observe(el); });
  }

  /* sfondi illustrati e foto-separatore: si caricano quando mancano ~1,5 schermate */
  var lazyBg = document.querySelectorAll('[data-lazy]');
  if('IntersectionObserver' in window){
    var bgIo = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('is-loaded'); bgIo.unobserve(en.target); } });
    }, { rootMargin:'1400px 0px 1400px 0px' });
    lazyBg.forEach(function(el){ bgIo.observe(el); });
  } else {
    lazyBg.forEach(function(el){ el.classList.add('is-loaded'); });
  }

  /* init */
  window.addEventListener('scroll', onScrollRaf, { passive:true });
  window.addEventListener('resize', function(){ setSizes(); measure(); onScroll(); updateInk(activeTabEl()); });
  setSizes();
  measure();
  onScroll();                                   /* subito: se la pagina si riapre già scorsa, niente salto al primo fotogramma */
  requestAnimationFrame(function(){ setSizes(); measure(); onScroll(); updateInk(tabs[0]); });
  if(document.fonts && document.fonts.ready){ document.fonts.ready.then(function(){ setSizes(); updateInk(activeTabEl()); }); }
})();

/* Il link "Chi Siamo" deve stare al centro del cartiglio della piovra (sfondo del secondo blocco dei Primi,
   image/sfondi/bg-primi2.webp, 656x1642, cartiglio centrato al 91,3% dell'altezza). Lo sfondo è ancorato in alto al blocco,
   il link segue invece il fondo del blocco: se i piatti cambiano altezza i due si sfasano. Qui il margine del link si
   ricalcola da quello che c'è davvero sulla pagina (telefono; su tablet/desktop lo sfondo non c'è). */
(function(){
  'use strict';
  var IMG_RATIO = 1642 / 656, CENTER = 1500 / 1642, BG_Y = 460;
  function place(){
    var cta = document.querySelector('.primi-cta');
    var blk = document.querySelector('.category[data-cat="primi"] .dish-block[data-block-idx="1"]');
    if(!cta || !blk) return;
    if(!window.matchMedia('(max-width:767px)').matches || !blk.clientWidth){ cta.style.marginTop = ''; return; }   /* lo sfondo c'è solo sul telefono */
    var target = BG_Y + CENTER * blk.clientWidth * IMG_RATIO;      /* centro del cartiglio, dall'alto del blocco */
    cta.style.marginTop = Math.round(target - blk.offsetHeight - cta.offsetHeight / 2) + 'px';
  }
  var queued = false;
  function queue(){ if(queued) return; queued = true; requestAnimationFrame(function(){ queued = false; place(); }); }
  place();
  window.addEventListener('load', queue);
  window.addEventListener('resize', queue);
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(queue);
})();

/* dati strutturati per Google: elenco dei piatti ricavato da js/menu-data.js */
if(window.IPMenu && IPMenu.addSchema) IPMenu.addSchema();
