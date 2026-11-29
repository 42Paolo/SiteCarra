/* ============================================================
   IN PIAZZA — pagina CHI SIAMO: comportamento specifico
   (hamburger, menu overlay e modal recensioni sono in js/overlay.js)
   ============================================================ */
(function(){
  'use strict';
  /* reveal all'ingresso in viewport (sezioni sotto la piega) */
  var reveals = document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in-view'); io.unobserve(en.target); } });
    }, { rootMargin:'0px 0px -10% 0px', threshold:0.08 });
    reveals.forEach(function(el){ io.observe(el); });
  } else {
    reveals.forEach(function(el){ el.classList.add('in-view'); });
  }
})();
