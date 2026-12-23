/* ============================================================
   SFONDI DEL MENU — SOLO COMPUTER (≥1024px), in image/sfondi/desktop/
   Ogni categoria si APRE e si CHIUDE con i suoi disegni originali (bg-<categoria>-desktop.webp e
   bg-<categoria>2-desktop.webp); IN MEZZO ci sono i 32 disegni (bg-desktop-NN-nome.webp), ciascuno in una sola
   categoria. Se il tratto in mezzo è più lungo della lista, i disegni tornano specchiati.
   I due piatti in evidenza hanno il loro sfondo (le righe in css/menu.css).
   ============================================================ */
(function(){
  var SEQUENZE = {
    antipasti: { apertura:'antipasti', chiusura:'antipasti2', disegni:['28-delfino-e-pesci', '01-mediterraneo', '12-medusa-e-branchi', '09-sardine-e-saraghi', '02-pelagici', '17-sgombri-e-barracuda', '31-calamaro-e-sardoni', '27-granchi-e-pesci'] },
    crudo:     { apertura:'crudo', chiusura:'crudo2', disegni:['14-tonni-e-pesci-spada', '05-tartaruga-nel-blu', '11-razza-e-pesci-volanti', '04-pesce-luna', '22-mante-e-lampughe', '19-pesci-farfalla-e-ricciole', '21-cernie-e-saraghi'] },
    primi:     { apertura:'primi', chiusura:'primi2', disegni:['10-polpo-e-mormore', '07-calamari-e-pesci', '18-seppia-e-san-pietro', '15-murena-e-scorfano', '24-aringhe-e-platessa', '20-merluzzi-e-naselli', '26-merluzzi-e-gallinelle'] },
    secondi:   { apertura:'secondi', chiusura:'secondi2', disegni:['13-spigole-e-draghi-marini', '30-balisto-e-cernia', '08-pesci-istrice', '32-mare-aperto', '06-cavallucci-e-orate', '29-pesci-di-portovenere'] },
    dolci:     { apertura:'dolci', chiusura:'dolci', disegni:['16-pesce-angelo-e-trombetta', '23-ippocampi-e-pesci-pappagallo', '03-farfalle-marine', '25-pesci-notturni'] }
  };
  var FILE = {
    'antipasti':'bg-antipasti-desktop.webp',
    'antipasti2':'bg-antipasti2-desktop.webp',
    'crudo':'bg-crudo-desktop.webp',
    'crudo2':'bg-crudo2-desktop.webp',
    'primi':'bg-primi-desktop.webp',
    'primi2':'bg-primi2-desktop.webp',
    'secondi':'bg-secondi-desktop.webp',
    'secondi2':'bg-secondi2-desktop.webp',
    'dolci':'bg-dolci-desktop.webp',
    '27-granchi-e-pesci':'bg-desktop-27-granchi-e-pesci.webp',
    '29-pesci-di-portovenere':'bg-desktop-29-pesci-di-portovenere.webp',
    '01-mediterraneo':'bg-desktop-01-mediterraneo.webp',
    '02-pelagici':'bg-desktop-02-pelagici.webp',
    '03-farfalle-marine':'bg-desktop-03-farfalle-marine.webp',
    '04-pesce-luna':'bg-desktop-04-pesce-luna.webp',
    '05-tartaruga-nel-blu':'bg-desktop-05-tartaruga-nel-blu.webp',
    '06-cavallucci-e-orate':'bg-desktop-06-cavallucci-e-orate.webp',
    '07-calamari-e-pesci':'bg-desktop-07-calamari-e-pesci.webp',
    '08-pesci-istrice':'bg-desktop-08-pesci-istrice.webp',
    '09-sardine-e-saraghi':'bg-desktop-09-sardine-e-saraghi.webp',
    '10-polpo-e-mormore':'bg-desktop-10-polpo-e-mormore.webp',
    '11-razza-e-pesci-volanti':'bg-desktop-11-razza-e-pesci-volanti.webp',
    '12-medusa-e-branchi':'bg-desktop-12-medusa-e-branchi.webp',
    '13-spigole-e-draghi-marini':'bg-desktop-13-spigole-e-draghi-marini.webp',
    '14-tonni-e-pesci-spada':'bg-desktop-14-tonni-e-pesci-spada.webp',
    '15-murena-e-scorfano':'bg-desktop-15-murena-e-scorfano.webp',
    '16-pesce-angelo-e-trombetta':'bg-desktop-16-pesce-angelo-e-trombetta.webp',
    '17-sgombri-e-barracuda':'bg-desktop-17-sgombri-e-barracuda.webp',
    '18-seppia-e-san-pietro':'bg-desktop-18-seppia-e-san-pietro.webp',
    '19-pesci-farfalla-e-ricciole':'bg-desktop-19-pesci-farfalla-e-ricciole.webp',
    '20-merluzzi-e-naselli':'bg-desktop-20-merluzzi-e-naselli.webp',
    '21-cernie-e-saraghi':'bg-desktop-21-cernie-e-saraghi.webp',
    '22-mante-e-lampughe':'bg-desktop-22-mante-e-lampughe.webp',
    '23-ippocampi-e-pesci-pappagallo':'bg-desktop-23-ippocampi-e-pesci-pappagallo.webp',
    '24-aringhe-e-platessa':'bg-desktop-24-aringhe-e-platessa.webp',
    '25-pesci-notturni':'bg-desktop-25-pesci-notturni.webp',
    '26-merluzzi-e-gallinelle':'bg-desktop-26-merluzzi-e-gallinelle.webp',
    '28-delfino-e-pesci':'bg-desktop-28-delfino-e-pesci.webp',
    '30-balisto-e-cernia':'bg-desktop-30-balisto-e-cernia.webp',
    '31-calamaro-e-sardoni':'bg-desktop-31-calamaro-e-sardoni.webp',
    '32-mare-aperto':'bg-desktop-32-mare-aperto.webp'
  };
  var PROPORZIONE = 941 / 1672;   /* altezza / larghezza dei disegni */
  var desktop = window.matchMedia('(min-width:1024px)');
  var categorie = [].slice.call(document.querySelectorAll('.category[data-cat]'));

  /* i tratti di sezione da riempire: tutto ciò che sta tra le foto panoramiche (i piatti in evidenza hanno il loro sfondo) */
  function tratti(cat){
    var base = cat.getBoundingClientRect().top, fine = cat.offsetHeight, inizio = 0, lista = [];
    [].forEach.call(cat.querySelectorAll('.photo-sep, .dish-block--premium'), function(el){
      var r = el.getBoundingClientRect();
      if(!r.height) return;
      if(r.top - base > inizio) lista.push([inizio, r.top - base]);
      inizio = r.bottom - base;
    });
    if(fine - inizio > 1) lista.push([inizio, fine]);
    return lista.filter(function(t){ return t[1] - t[0] > 120; });
  }

  /* ogni disegno si scarica solo quando sta per entrare nello schermo */
  function carica(d){ d.style.backgroundImage = "url('" + d.getAttribute('data-file') + "')"; }
  var vicino = window.IntersectionObserver ? new IntersectionObserver(function(voci){
    voci.forEach(function(v){ if(v.isIntersecting){ carica(v.target); vicino.unobserve(v.target); } });
  }, { rootMargin:'900px 0px' }) : null;

  function disegna(cat){
    var seq = SEQUENZE[cat.getAttribute('data-cat')];
    if(!seq) return;
    var strato = cat.querySelector(':scope > .menu-art');
    if(!desktop.matches){
      if(strato){ strato.remove(); cat.classList.remove('has-art'); cat.removeAttribute('data-art'); }
      return;
    }
    var larghezza = cat.offsetWidth, alto = larghezza * PROPORZIONE;
    var lista = tratti(cat);
    var firma = larghezza + ':' + lista.map(function(t){ return Math.round(t[0]) + '-' + Math.round(t[1]); }).join(',');
    if(strato && cat.getAttribute('data-art') === firma) return;

    var posti = [];
    lista.forEach(function(t){
      var spazio = t[1] - t[0];
      var n = Math.max(1, Math.floor(spazio / alto));
      var h = Math.min(alto, spazio);
      for(var i = 0; i < n; i++){
        var top = n === 1 ? t[0] + (spazio - h) / 2 : t[0] + i * (spazio - h) / (n - 1);
        posti.push({ top:top, h:h });
      }
    });

    var mezzo = seq.disegni, N = mezzo.length, ultimo = posti.length - 1;
    var nomi = posti.map(function(p, i){
      if(i === 0) return seq.apertura;
      if(i === ultimo) return seq.chiusura;
      return (Math.floor((i - 1) / N) % 2 ? '>' : '') + mezzo[(i - 1) % N];
    });

    if(!strato){
      strato = document.createElement('div');
      strato.className = 'menu-art';
      strato.setAttribute('aria-hidden', 'true');
      cat.insertBefore(strato, cat.firstChild);
      cat.classList.add('has-art');
    }
    strato.textContent = '';
    posti.forEach(function(p, i){
      var nome = nomi[i], file = FILE[nome.replace('>', '')];
      var d = document.createElement('div');
      d.className = 'menu-art__disegno' + (nome.indexOf('>') > -1 ? ' is-specchiato' : '') + (i === 0 ? ' is-apertura' : '') + (i === posti.length - 1 && i > 0 ? ' is-chiusura' : '');
      d.setAttribute('data-disegno', nome);
      d.style.top = p.top + 'px';
      d.style.height = p.h + 'px';
      d.setAttribute('data-file', 'image/sfondi/desktop/' + file);
      strato.appendChild(d);
      if(vicino) vicino.observe(d); else carica(d);
    });
    cat.setAttribute('data-art', firma);
  }

  var inAttesa = 0;
  function tutte(){
    cancelAnimationFrame(inAttesa);
    inAttesa = requestAnimationFrame(function(){ categorie.forEach(disegna); });
  }

  function avvia(){
    tutte();
    if(window.ResizeObserver){
      var ro = new ResizeObserver(tutte);
      categorie.forEach(function(c){ ro.observe(c); });
    }else{
      window.addEventListener('resize', tutte);
    }
    if(desktop.addEventListener) desktop.addEventListener('change', tutte);
  }
  /* dopo il caricamento della pagina: i disegni non rallentano la prima schermata */
  if(document.readyState === 'complete') avvia();
  else window.addEventListener('load', avvia);
})();
