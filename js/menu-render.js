/* ============================================================
   IN PIAZZA — disegna il menu (pagina MENU)
   Prende l'elenco dei piatti da js/menu-data.js e, per ogni categoria, costruisce
   foto, nomi e divisori. Di solito NON serve toccare questo file: per cambiare
   i piatti si usa js/menu-data.js.

   Come funziona: ogni categoria in index.html ha un <div class="dish-list"> seguito
   da  <script>IPMenu.render('nome-categoria')</script>. I piatti vengono disegnati
   mentre la pagina viene letta, così niente si sposta dopo che è apparso.
   I piatti sono scritti anche dentro index.html (tra <!--MENU-STATICO--> e <!--/MENU-STATICO-->) da
   strumenti/prerender-menu.js, perché Google li legga subito anche senza JavaScript. Se qui sotto non
   cambia niente, il codice li lascia dov'è; se i piatti sono cambiati li ridisegna.
   ============================================================ */
window.IPMenu = (function(){
  'use strict';

  var MENU = window.IP_MENU;   /* i piatti vengono da js/menu-data.js */

  /* ---------- IMPAGINAZIONE (serve solo per cambiare i divisori) ---------- */
  var DISHES_PER_BLOCK = 5;   /* ogni quanti piatti spunta un divisorio */
  var BLOCK_SIZES = { secondi: 4 };
  /* suddivisione a mano in blocchi: quanti piatti in ciascun blocco (l'ultimo prende tutti i rimasti).
     Primi: il secondo blocco deve iniziare da «Gnocchi alla Batì», dove parte lo sfondo con i pesci. */
  var BLOCK_SPLIT = { primi: [4, 6] };
  /* separatore inline FOTO per categoria (invece dell'onda): classe modificatrice */
  var INLINE_PHOTO = { antipasti: 'photo-sep--dv6', crudo: 'photo-sep--dv7', primi: 'photo-sep--dv9' };
  /* separatori diversi dal predefinito, per posizione (indice del blocco che precede il separatore) */
  var INLINE_PHOTO_AT = {
    antipasti: { 1: 'photo-sep--dv12' },   /* Acciughe -> Gran Catalana (chiesa di San Pietro) */
    crudo:     { 1: 'photo-sep--dv11' }    /* Gran Plateau -> Plateau Royale (arco sul sentiero) */
  };
  /* nome della categoria quando non coincide con l'id (kicker del desktop) */
  var CAT_LABEL = { crudo: 'Il Crudo' };

  function esc(s){
    return String(s).replace(/[&<>"]/g, function(c){
      return ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' })[c];
    });
  }

  /* foto del piatto — elemento a sé, sborda dal lato esterno della colonna.
     Due versioni (450px e 900px): il browser sceglie in base a schermo e densità.
     La prima foto della pagina è quella visibile subito: niente lazy-loading, priorità alta. */
  var eagerImgs = 1;
  function plateHTML(side, d){
    var inner;
    if(d.img){
      var eager = eagerImgs > 0; if(eager) eagerImgs--;
      var small = d.img.replace(/\.webp$/, '-450.webp');
      inner = '<div class="plate plate--photo"><img src="'+esc(d.img)+'" srcset="'+esc(small)+' 450w, '+esc(d.img)+' 900w"'
        + ' sizes="'+(d.premium ? '(min-width:1024px) 440px, 88vw' : (side === 'pair' ? '(min-width:1024px) 320px, 42vw' : '(min-width:1024px) 440px, 45vw'))+'" width="900" height="900" alt="'+esc(d.n)+'" decoding="async"'
        + (eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' /></div>';
    } else {
      inner = '<div class="plate"><span class="plate__label">Foto piatto</span></div>';
    }
    return '<div class="plate-block plate-block--'+side+(d.img ? ' plate-block--photo' : '')+(d.feature ? ' plate-block--feature' : '')+'">'+inner+'</div>';
  }

  /* testo del piatto — nome + ingredienti SEMPRE visibili (niente accordion).
     dish__kicker (nome categoria) è nascosto su mobile via CSS: serve solo
     da desktop, dove ogni piatto è la sua schermata e perde di vista il
     titolone della categoria scrollando. */
  function textHTML(d, catId){
    var html = '<article class="text-block dish">'
      + '<span class="dish__kicker">'+esc(CAT_LABEL[catId] || catId)+'</span>'
      + '<h3 class="dish__name">'+esc(d.n)+'</h3>';
    if(d.d){ html += '<p class="dish__desc">'+esc(d.d)+'</p>'; }
    return html + '</article>';
  }

  /* divisorio a onde (riusa il separatore già presente) */
  function inlineSeparatorHTML(){
    return '<div class="separator separator--inline" aria-hidden="true">'
      + '<svg class="separator__waves" viewBox="0 0 390 128" preserveAspectRatio="none">'
      +   '<path d="M0 58 C70 34 130 78 200 60 C275 41 330 76 390 56 L390 128 L0 128 Z" fill="#b9d2e4"/>'
      +   '<path d="M0 78 C80 56 140 96 215 78 C300 57 345 92 390 76 L390 128 L0 128 Z" fill="#6fa1c6" opacity=".55"/>'
      +   '<path d="M0 96 C70 78 150 112 220 96 C300 78 350 108 390 94 L390 128 L0 128 Z" fill="#1d4670" opacity=".9"/>'
      + '</svg></div>';
  }

  /* spezza in blocchi da DISHES_PER_BLOCK; se l'ULTIMO blocco resterebbe di 1
     piatto (orfano), lo accorpa al precedente -> niente divisorio incollato
     a quello di fine categoria (es. 11 -> [5,6], non [5,5,1]). */
  function chunk(arr, catId){
    var size = (BLOCK_SIZES[catId] !== undefined) ? BLOCK_SIZES[catId] : DISHES_PER_BLOCK;
    var blocks = [];
    var split = BLOCK_SPLIT[catId];
    if(split){
      var pos = 0;
      split.forEach(function(n, k){
        var end = (k === split.length - 1) ? arr.length : pos + n;
        blocks.push(arr.slice(pos, end)); pos = end;
      });
      if(pos < arr.length) blocks.push(arr.slice(pos));
      return blocks.filter(function(b){ return b.length; });
    }
    for(var i=0; i<arr.length; i+=size){ blocks.push(arr.slice(i, i+size)); }
    if(blocks.length > 1 && blocks[blocks.length-1].length < 2){
      var orphan = blocks.pop();
      blocks[blocks.length-1] = blocks[blocks.length-1].concat(orphan);
    }
    return blocks;
  }

  /* un blocco -> masonry a 2 colonne, ESATTAMENTE 1 foto per piatto, con la foto
     SEMPRE di FRONTE (colonna opposta) al titolo — mai sotto nella stessa colonna:
       • indice locale PARI    -> foto a SINISTRA, testo a DESTRA
       • indice locale DISPARI -> testo a SINISTRA, foto a DESTRA (specchiato)
     Le colonne restano bilanciate (stesso n. di elementi) e #foto == #piatti. */
  function blockHTML(dishes, catId){
    var left = [], right = [];
    dishes.forEach(function(d, i){
      if(i % 2 === 0){ left.push(plateHTML('left', d));  right.push(textHTML(d, catId)); }
      else           { left.push(textHTML(d, catId)); right.push(plateHTML('right', d)); }
    });
    return '<div class="dishes">'
      + '<div class="dishes__col dishes__col--left">'  + left.join('')  + '</div>'
      + '<div class="dishes__col dishes__col--right">' + right.join('') + '</div>'
      + '</div>';
  }

  /* gruppo di piatti sotto un unico titolo (group nel MENU, es. «Pescato al Forno»):
     titolo e nota sopra, i piatti affiancati e il loro nome SOTTO ogni foto. */
  function groupHTML(g, catId){
    var head = '<article class="text-block dish dish-pair__head">'
      + '<span class="dish__kicker">'+esc(CAT_LABEL[catId] || catId)+'</span>'
      + '<h3 class="dish__name">'+esc(g.group)+'</h3>'
      + (g.d ? '<p class="dish__desc">'+esc(g.d)+'</p>' : '')
      + '</article>';
    var items = g.items.map(function(it){
      return '<div class="dish-pair__item">' + plateHTML('pair', it)
        + '<div class="text-block dish-pair__name"><h4 class="dish__name">'+esc(it.n)+'</h4></div></div>';
    }).join('');
    return '<div class="dish-pair">' + head + '<div class="dish-pair__plates">' + items + '</div></div>';
  }

  /* sezione "in evidenza" (premium:true nel MENU): i piatti di punta, uno per volta, centrati e grandi,
     in un blocco più alto con spazio per uno sfondo dedicato (vedi .dish-block--premium nel CSS). */
  function premiumHTML(list, catId, idx){
    return '<div class="dish-block dish-block--premium" data-block-idx="'+idx+'" data-lazy>'
      + blockHTML(list, catId) + '</div>';
  }

  /* «firma» di un testo: serve solo a capire se i piatti nell'HTML sono gli stessi di menu-data.js */
  function signature(s){
    var x = 5381;
    for(var i=0; i<s.length; i++){ x = ((x << 5) + x + s.charCodeAt(i)) | 0; }
    return (x >>> 0).toString(36) + '-' + s.length;
  }

  function renderCategory(catId){
    var host = document.querySelector('.dish-list[data-cat="'+catId+'"]');
    var data = MENU[catId];
    if(!host || !data) return;
    var normal  = data.filter(function(d){ return !d.premium && !d.group; });
    var premium = data.filter(function(d){ return d.premium; });
    var groups  = data.filter(function(d){ return d.group; });
    var blocks = chunk(normal, catId);
    var html = '';
    blocks.forEach(function(b, idx){
      html += '<div class="dish-block" data-block-idx="'+idx+'" data-lazy>';
      html += blockHTML(b, catId);
      if(idx === blocks.length - 1){ html += groups.map(function(g){ return groupHTML(g, catId); }).join(''); }   /* i gruppi chiudono l'ultimo blocco */
      html += '</div>';
      if(idx < blocks.length - 1 || premium.length){
        var inlineCls = (INLINE_PHOTO_AT[catId] && INLINE_PHOTO_AT[catId][idx]) || INLINE_PHOTO[catId];
        html += inlineCls
          ? '<div class="photo-sep photo-sep--inline '+inlineCls+'" aria-hidden="true" data-lazy></div>'
          : inlineSeparatorHTML();
      }
    });
    if(premium.length){ html += premiumHTML(premium, catId, blocks.length); }
    /* Se la pagina contiene già questi stessi piatti scritti nell'HTML (li mette strumenti/prerender-menu.js, serve a
       Google) non si ridisegna niente: sono identici. Se invece i piatti sono cambiati (menu-data.js modificato e HTML
       non rigenerato) le firme sono diverse e si ridisegna tutto da zero, quindi il sito mostra sempre i dati veri. */
    var sig = signature(html);
    if(host.getAttribute('data-sig') === sig) return;
    host.innerHTML = html;
    host.setAttribute('data-sig', sig);
  }

  /* dati per Google: l'elenco dei piatti (preso da menu-data.js, quindi sempre aggiornato) viene
     aggiunto alla pagina come "Menu" strutturato. Niente da modificare a mano. */
  function addSchema(){
    var sections = Object.keys(MENU).map(function(cat){
      return {
        '@type': 'MenuSection',
        name: CAT_LABEL[cat] || cat.charAt(0).toUpperCase() + cat.slice(1),
        hasMenuItem: MENU[cat].reduce(function(list, d){
          /* un gruppo (es. «Pescato al Forno») diventa una voce per ogni suo piatto */
          var dishes = d.group ? d.items.map(function(it){ return { n:it.n, d:d.group + (d.d ? ': ' + d.d : ''), img:it.img }; }) : [d];
          dishes.forEach(function(x){
            var item = { '@type': 'MenuItem', name: x.n };
            if(x.d) item.description = x.d;
            if(x.img) item.image = new URL(x.img, document.baseURI).href;
            list.push(item);
          });
          return list;
        }, [])
      };
    });
    var json = JSON.stringify({ '@context':'https://schema.org', '@type':'Menu', name:'Menu di In Piazza', inLanguage:'it', hasMenuSection:sections });
    /* lo stesso elenco è già scritto nell'HTML (strumenti/prerender-menu.js): se è identico non si aggiunge una copia */
    var old = document.getElementById('menu-schema');
    if(old){ if(old.textContent === json) return; old.parentNode.removeChild(old); }
    var tag = document.createElement('script');
    tag.type = 'application/ld+json';
    tag.id = 'menu-schema';
    tag.textContent = json;
    document.head.appendChild(tag);
  }

  return { render: renderCategory, addSchema: addSchema };
})();
