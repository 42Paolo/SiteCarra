/* ============================================================
   IN PIAZZA — overlay.js
   Comportamento condiviso da tutte le pagine: hamburger + menu overlay
   (tenda d'onda) e modal recensioni (Google / Tripadvisor). Ogni pagina
   aggiunge poi un proprio <script> per la logica specifica (rendering
   del menu e scroll-spy in index.html, reveal-on-scroll in chi-siamo.html).
   ============================================================ */
(function(){
  'use strict';
  document.documentElement.classList.add('js');

  /* chi ha chiesto "movimento ridotto" non deve vedere scroll animati */
  var reduceMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches:false };

  /* iPhone mostra che il dito ha toccato una voce (:active nel CSS) solo se qualcuno ascolta il tocco */
  document.addEventListener('touchstart', function(){}, { passive:true });

  /* salto a un punto della pagina (schede delle categorie, «Menu Galleria»): vicino si scorre morbido; lontano
     (più di due schermate) si va diretti, così il telefono non deve disegnare e scaricare tutto quello che c'è in mezzo.
     (Saltare «quasi» e poi scorrere non funziona: Safari riparte dal punto di prima.) */
  window.ipVai = function(el){
    if(!el) return;
    var lontano = Math.abs(el.getBoundingClientRect().top) > 2 * window.innerHeight;
    el.scrollIntoView({ behavior: (lontano || reduceMotion.matches) ? 'auto' : 'smooth', block:'start' });
  };

  /* ---------- SOCIAL (UNICO elenco: menu a tendina + footer di tutte le pagine) ----------
     Per cambiare un link modifica SOLO `href` qui sotto. Con href vuoto l'icona resta
     visibile ma non cliccabile (segnaposto). Ordine = ordine delle icone.
     I loghi sono i file ufficiali in image/social/ (campo `logo`). */
  var SOCIAL = [
    { name:'Facebook',    href:'https://www.facebook.com/InPiazzaCaldine/', logo:'image/social/facebook.svg' },
    { name:'Instagram',   href:'https://www.instagram.com/inpiazza_/',        logo:'image/social/instagram.svg' },
    { name:'Google',      href:'https://maps.app.goo.gl/5trc5QQUGpTFEYTVA', logo:'image/social/google.svg', badge:true }
  ];
  document.querySelectorAll('[data-social]').forEach(function(box){
    SOCIAL.forEach(function(sc){
      var el = document.createElement(sc.href ? 'a' : 'span');
      el.className = 'social-dot social-dot--logo' + (sc.badge ? ' social-dot--badge' : '');
      if(sc.href){
        el.href = sc.href; el.target = '_blank'; el.rel = 'noopener noreferrer';
        el.setAttribute('aria-label', sc.name);
      } else {
        el.setAttribute('aria-hidden', 'true');
      }
      el.innerHTML = '<img src="'+sc.logo+'" alt="" width="64" height="64" decoding="async">';
      box.appendChild(el);
    });
  });

  /* finestra «Recensisci»: solo i due loghi grandi, con i link delle pagine di recensione
     (separati dai social qui sopra). Per cambiare un indirizzo modifica solo questo elenco. */
  var REVIEW_LINKS = {
    Google:      'https://maps.app.goo.gl/5trc5QQUGpTFEYTVA',
    Tripadvisor: 'https://www.tripadvisor.com/Restaurant_Review-g12083518-d15848178-Reviews-In_Piazza-Caldine_Tuscany.html'
  };
  document.querySelectorAll('.review-card[data-review]').forEach(function(a){
    var href = REVIEW_LINKS[a.getAttribute('data-review')];
    if(href) a.href = href;
  });

  /* due hamburger possono coesistere nel DOM (header mobile + barra
     desktop di index.html): solo uno è visibile per volta, entrambi
     aprono/chiudono lo stesso menu. */
  var hamburgers  = Array.prototype.slice.call(document.querySelectorAll('.hamburger'));
  var closeBtn    = document.querySelector('.overlay-close');
  var overlay     = document.getElementById('overlay-menu');
  var reviewTrigger = document.getElementById('review-trigger');
  var reviewModal   = document.getElementById('review-modal');
  var reviewClose   = reviewModal ? reviewModal.querySelector('.review-modal__close') : null;
  var curtain     = overlay.querySelector('.wave-curtain');

  /* il resto della pagina (header, menu, footer…) è reso inerte mentre un dialogo è aperto:
     il focus da tastiera e i lettori di schermo restano dentro al menu / alla finestra. */
  var pageEls = Array.prototype.filter.call(overlay.parentNode.children, function(el){
    return el !== overlay && el !== reviewModal && el.nodeName !== 'SCRIPT';
  });
  function setInert(list, on){ list.forEach(function(el){ el.inert = on; }); }
  function refocus(el){ if(el && document.contains(el) && el.focus) el.focus({ preventScroll:true }); }
  /* con la tastiera il focus va sulla X; con il dito o il mouse va sulla finestra intera, senza il riquadro blu intorno alla X */
  function focusDialog(dialog, btn, e){
    if(e && e.detail){ dialog.setAttribute('tabindex', '-1'); dialog.focus({ preventScroll:true }); }
    else (btn || dialog).focus({ preventScroll:true });
  }

  /* TOCCHI «FANTASMA»: mentre il menu si apre o si chiude, sotto il dito può esserci una cosa diversa da quella che si vede
     (la X non ancora comparsa al posto dell'hamburger, un link della pagina sotto al menu che si sta chiudendo, una card
     delle recensioni che deve ancora arrivare). Per un istante i tocchi non contano. Tastiera e lettori di schermo
     (e.detail = 0) passano sempre. */
  var shieldUntil = 0;
  function shield(ms){ shieldUntil = Date.now() + ms; }
  document.addEventListener('click', function(e){
    if(e.detail && Date.now() < shieldUntil){ e.preventDefault(); e.stopPropagation(); }
  }, true);

  /* menu e recensioni coprono tutto: il dito che scorre sopra non deve muovere la pagina sotto (su iPhone overflow:hidden
     non basta). Se la vista è ingrandita con due dita si lascia fare, altrimenti non si potrebbe più spostare. */
  [overlay, reviewModal].forEach(function(el){
    if(el) el.addEventListener('touchmove', function(e){
      if(e.touches.length === 1 && (!window.visualViewport || window.visualViewport.scale < 1.05)) e.preventDefault();
    }, { passive:false });
  });

  /* sfondo illustrato del menu su mobile: si carica a pagina finita (o appena l'utente
     si avvicina all'hamburger), così non compete con le risorse della prima schermata */
  function loadCurtain(){ if(curtain) curtain.classList.add('is-loaded'); }
  hamburgers.forEach(function(h){
    ['pointerdown','touchstart','focus'].forEach(function(t){ h.addEventListener(t, loadCurtain, { once:true, passive:true }); });
  });
  window.addEventListener('load', function(){ setTimeout(loadCurtain, 300); });

  var menuOpener = null;
  function openMenu(e){
    menuOpener = document.activeElement;
    loadCurtain();
    document.body.classList.add('menu-open');
    hamburgers.forEach(function(h){ h.setAttribute('aria-expanded','true'); });
    overlay.setAttribute('aria-hidden','false');
    overlay.inert = false;
    setInert(pageEls, true);
    focusDialog(overlay, closeBtn, e);
    shield(300);
  }
  function closeMenu(){
    document.body.classList.remove('menu-open');
    hamburgers.forEach(function(h){ h.setAttribute('aria-expanded','false'); });
    overlay.setAttribute('aria-hidden','true');
    overlay.inert = true;
    setInert(pageEls, false);
    refocus(menuOpener); menuOpener = null;
    shield(300);
  }
  hamburgers.forEach(function(h){ h.addEventListener('click', openMenu); });
  closeBtn.addEventListener('click', closeMenu);

  overlay.querySelectorAll('.menu-overlay__nav .ov-link:not(#review-trigger)').forEach(function(a){
    a.addEventListener('click', function(e){
      var href = a.getAttribute('href');
      if(href && href.charAt(0) === '#'){                       /* ancora nella stessa pagina */
        e.preventDefault();
        closeMenu();
        window.ipVai(document.querySelector(href));
      } else if(a.getAttribute('aria-current') === 'page'){      /* la voce della pagina in cui siamo: basta chiudere */
        e.preventDefault();
        closeMenu();
      } else {
        /* altra pagina: la nuova pagina nasce con il menu già aperto e l'onda si ritira subito dopo
           (stessa scena, nessuno stacco). Il segnale vale pochi secondi (vedi sotto). */
        a.classList.add('is-going');              /* la voce toccata resta accesa finché arriva la pagina */
        try{ sessionStorage.setItem('ip-menu-return', String(Date.now())); }catch(err){}
      }
    });
  });
  overlay.querySelectorAll('.menu-overlay__bar a').forEach(function(a){ a.addEventListener('click', closeMenu); });

  /* modal recensioni (Google / Tripadvisor) — il menu resta aperto e frenato
     dietro il vetro smerigliato: chiudendo il modal si torna alla selezione */
  var reviewOpener = null;
  function openReview(e){
    reviewOpener = document.activeElement;
    document.body.classList.add('review-open');
    reviewModal.setAttribute('aria-hidden','false');
    reviewModal.inert = false;
    overlay.inert = true;                       /* il menu sotto al vetro non è raggiungibile */
    focusDialog(reviewModal, reviewClose, e);
    shield(350);
  }
  function closeReview(){
    document.body.classList.remove('review-open');
    reviewModal.setAttribute('aria-hidden','true');
    reviewModal.inert = true;
    if(document.body.classList.contains('menu-open')) overlay.inert = false;
    refocus(reviewOpener); reviewOpener = null;
    shield(250);
  }
  if(reviewTrigger && reviewModal){
    reviewTrigger.addEventListener('click', openReview);
    reviewClose.addEventListener('click', closeReview);
    reviewModal.addEventListener('click', function(e){ if(e.target === reviewModal) closeReview(); });
    reviewModal.querySelectorAll('.review-card').forEach(function(a){ a.addEventListener('click', function(){ setTimeout(closeReview, 200); }); });
  }

  /* arrivo da un link del menu: lo script in testa al <body> ha già aperto l'overlay (senza animazione);
     appena la pagina è pronta lo chiudiamo, così si vede l'onda ritirarsi e rivelare la pagina nuova */
  if(document.body.classList.contains('menu-instant')){
    loadCurtain();
    shield(900);
    var settled = false;
    var settle = function(){
      if(settled) return; settled = true;
      requestAnimationFrame(function(){ requestAnimationFrame(function(){
        document.body.classList.remove('menu-open', 'menu-instant');
        shield(300);
      }); });
    };
    /* non si aspettano tutte le foto: al massimo un terzo di secondo, poi l'onda se ne va */
    if(document.readyState === 'complete') settle(); else { window.addEventListener('load', settle); setTimeout(settle, 300); }
  }

  /* «Indietro»: il browser ripresenta la pagina com'era quando l'hai lasciata, cioè col menu ancora aperto sopra.
     Si chiude subito, senza animazione. */
  window.addEventListener('pageshow', function(e){
    if(!e.persisted) return;
    var b = document.body;
    b.classList.add('menu-instant');
    if(b.classList.contains('review-open')) closeReview();
    if(b.classList.contains('menu-open')) closeMenu();
    Array.prototype.forEach.call(overlay.querySelectorAll('.is-going'), function(a){ a.classList.remove('is-going'); });
    shieldUntil = 0;
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ b.classList.remove('menu-instant'); }); });
  });

  /* un tocco sull'hamburger arrivato prima di questo script (rete lenta) non va perso: lo segna la riga in testa al <body> */
  window.ipMenuPronto = true;
  if(window.ipMenuInAttesa) openMenu({ detail:1 });

  /* Esc: chiude prima la finestra recensioni, poi il menu */
  document.addEventListener('keydown', function(e){
    if(e.key !== 'Escape') return;
    if(document.body.classList.contains('review-open')) closeReview();
    else if(document.body.classList.contains('menu-open')) closeMenu();
  });
})();
