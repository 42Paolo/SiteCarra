/* ============================================================
   IN PIAZZA — pagina CHI SIAMO: comportamento specifico
   (hamburger, menu overlay e modal recensioni sono in js/overlay.js)
   ============================================================ */
(function(){
  'use strict';
  /* comparsa all'ingresso: solo per le sezioni sotto lo schermo, quelle già visibili restano come sono */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if('IntersectionObserver' in window){
    var sotto = reveals.map(function(el){ return el.getBoundingClientRect().top >= window.innerHeight; });
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in-view'); io.unobserve(en.target); } });
    });
    reveals.forEach(function(el, i){
      if(sotto[i]){ el.classList.add('pre-reveal'); io.observe(el); } else el.classList.add('in-view');
    });
  } else {
    reveals.forEach(function(el){ el.classList.add('in-view'); });
  }
})();

/* ============================================================
   VIDEO di «La sala» e «Il personale»
   Clip senza audio. Partono quando il riquadro entra nello schermo e si fermano quando esce.
   A fine clip il video resta fermo un momento, si sfoca, riparte dall'inizio e torna nitido
   (la sfocatura è in css/chi-siamo.css, classe .is-blur / .is-playing).
   Con "riduci animazioni" attivo non parte nulla: resta l'immagine di anteprima.
   ============================================================ */
(function(){
  'use strict';
  var tiles = document.querySelectorAll('.chi-tile--video');
  if(!tiles.length || !('IntersectionObserver' in window)) return;
  if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var HOLD = 900;     /* ms di pausa sull'ultimo fotogramma prima di sfocare */
  var BLUR = 600;     /* ms di sfocatura prima di ripartire (poco più di --blur-t) */

  tiles.forEach(function(tile){
    var v = tile.querySelector('video');
    var visible = false, timer = null;

    function play(){
      if(!v.getAttribute('src')) v.setAttribute('src', v.getAttribute('data-src'));
      var p = v.play();
      /* se il telefono blocca l'avvio automatico (es. risparmio energetico) resta l'anteprima, nitida */
      if(p && p.catch) p.catch(function(){ tile.classList.remove('is-blur'); tile.classList.add('is-playing'); });
    }
    function restart(){
      v.currentTime = 0;
      if(visible) play();
    }

    v.addEventListener('playing', function(){
      tile.classList.remove('is-blur');
      tile.classList.add('is-playing');
    });
    v.addEventListener('ended', function(){
      clearTimeout(timer);
      timer = setTimeout(function(){
        tile.classList.add('is-blur');
        tile.classList.remove('is-playing');
        timer = setTimeout(restart, BLUR);
      }, HOLD);
    });

    new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        visible = en.isIntersecting;
        if(visible){
          clearTimeout(timer);
          if(v.ended) restart(); else play();
        } else {
          clearTimeout(timer);
          v.pause();
        }
      });
    }, { threshold:0.4 }).observe(tile);
  });
})();
