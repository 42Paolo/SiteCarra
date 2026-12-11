/* ============================================================
   IL MENU — QUI SI CAMBIANO I PIATTI

   Ogni piatto è una riga fatta così:
       { n:"Nome del piatto", d:"Descrizione (facoltativa).", img:"image/piatti/nome-foto.webp" },

     n    = il nome (serve sempre)
     d    = ingredienti o note sotto il nome. Se non servono, cancella tutto  d:"…",
     img  = la foto. Se la foto non c'è ancora, cancella  img:"…"  e il sito
            mostra il cerchio vuoto "Foto piatto" (si può aggiungere dopo).

   Da ricordare:
     • Ogni riga finisce con una virgola, TRANNE l'ultima di ogni elenco.
     • Le virgolette sono quelle dritte "così", mai quelle curve.
     • L'ordine delle righe è l'ordine sul sito. I divisori (onde o foto) si
       mettono da soli ogni 5 piatti circa: non c'è niente da spostare.
     • Per spostare un piatto in un'altra categoria: taglia la riga e
       incollala nell'altro elenco.
     • premium:true = piatto "in evidenza" (grande, con lo sfondo dedicato).
       Compare sempre in fondo alla sua categoria.
     • group = più piatti sotto un unico titolo (oggi: "Pescato al Forno" nei Secondi).
       Il titolo sta sopra, i piatti affiancati e il loro nome sotto ogni foto:
           { group:"Titolo", d:"Nota.", items:[ { n:"Piatto 1", img:"…" }, { n:"Piatto 2", img:"…" } ] }
     • Le foto nuove si preparano con lo strumento descritto nel README.

   Finito? Salva e ricarica la pagina (Cmd+Maiusc+R) per controllare.
   ============================================================ */

window.IP_MENU = {
  antipasti: [
    { n:"Covaccino stracchino e pesto di Portovenere", img:"image/piatti/covaccino-pesto.webp" },
    { n:"Frittelle di rossetti", img:"image/piatti/frittelle-gianchetti.webp" },
    { n:"Muscoli ripieni della Palmaria", d:"Antica ricetta di Portovenere.", img:"image/piatti/muscoli-ripieni.webp" },
    { n:"Impepata di cozze della Palmaria", img:"image/piatti/impepata-cozze.webp" },
    { n:"Panure di Scampi", img:"image/piatti/panure-scampi.webp" },
    { n:"Spadellata di mare per 2 persone", d:"Cozze, vongole veraci, calamari, scampi, mazzancolle, gamberoni, granchio blu, cicale.", img:"image/piatti/spadellata-di-mare-argento.webp" },
    { n:"Polpo alla ligure", d:"Polpo, patate, fagiolini al vapore, olive taggiasche, pesto di Portovenere.", img:"image/piatti/polpo-ligure.webp" },
    { n:"Svaporata di mare caldo", d:"Calamari e gambero rosa su letto di verdure.", img:"image/piatti/svaporata-di-mare.webp" },
    { n:"Acciughe di Monterosso", d:"Impanate e fritte, con stecco di cozze impanate e fritte.", img:"image/piatti/acciughe-monterosso.webp" },
    { n:"Gran Catalana di crostacei", d:"Astice, gambero rosa, gambero rosso, scampo e la sua maionese fatta a mano.", premium:true, img:"image/piatti/gran-catalana.webp" }
  ],
  crudo: [
    { n:"Ostriche verdi del Golfo dei Poeti", img:"image/piatti/ostriche-golfo-dei-poeti.webp" },
    { n:"Gambero Rosso di Mazara del Vallo", img:"image/piatti/gambero-rosso.webp" },
    { n:"Gambero Rosa", img:"image/piatti/gambero-rosa.webp" },
    { n:"Scampi", img:"image/piatti/scampi.webp" },
    { n:"Mazzancolle", img:"image/piatti/mazzancolle-grigliata.webp" },
    { n:"Tartare di Tonno e Frutti di Bosco", img:"image/piatti/tartare-tonno.webp" },
    { n:"Tartare di Scampi e Frutti di Bosco", img:"image/piatti/tartare-scampi.webp" },
    { n:"Plateau di Gambero Rosso e Scampi", d:"Con sorbetto alla mela e fragole.", img:"image/piatti/plateau-gambero-scampi.webp" },
    { n:"Gran Plateau", d:"Tartare di tonno, gambero rosso, gambero rosa, scampi, mazzancolle.", img:"image/piatti/gran-plateau.webp" },
    { n:"Plateau Royale Double x2", d:"Per gli amanti della tradizione.", premium:true, img:"image/piatti/plateau-royale-2.webp" }
  ],
  primi: [
    { n:"Linguine Vongole veraci e Bottarga", d:"Bottarga tagliata a coltello.", img:"image/piatti/linguine-vongole.webp" },
    { n:"Paccheri alla Triglia di scoglio", img:"image/piatti/paccheri-triglia-scoglio.webp" },
    { n:"Paccheri Tonno fresco e Pomodorini", d:"Su tartare di tonno crudo.", img:"image/piatti/paccheri-tonno-pomodorini.webp" },
    { n:"Pansotti Capesante e Gambero Rosa", d:"Su tartare di gambero rosa e gambero rosso in purezza.", img:"image/piatti/pansotti-gambero-rosa.webp" },
    { n:"Gnocchi alla Batì", d:"Scampi e curry con flambè d'Armagnac.", img:"image/piatti/gnocchi-bati.webp" },
    { n:"Caciucco", d:"Su ordinazione.", img:"image/piatti/caciucco.webp" },
    { n:"Linguine ai Muscoli", d:"Della Palmaria.", img:"image/piatti/linguine-muscoli.webp" },
    { n:"Linguine ai Frutti di mare", img:"image/piatti/linguine-frutti-di-mare-piatto-2.webp" },
    { n:"Trofie al Pesto di Portovenere", img:"image/piatti/trofie-pesto.webp" },
    { n:"Gran Plateau di spaghetto alla chitarra all'astice", d:"Minimo 2 persone.", img:"image/piatti/spaghetto-chitarra-astice.webp" }
  ],
  secondi: [
    { n:"Gran Frittura Ligure", d:"Stecco di cozze, acciughe di Monterosso impanate, sarde, acciughe, triglie, San Pietro, calamari, gamberi, patate fritte.", img:"image/piatti/frittura-ligure.webp" },
    { n:"Gran Grigliata di Pescato", d:"Tonno, gambero rosa, mazzancola, capesante, calamari su letto di verdure.", img:"image/piatti/gran-grigliata.webp" },
    { n:"Grigliata di Calamari", img:"image/piatti/grigliata-calamari.webp" },
    { n:"Grigliata di Mazzancolle", img:"image/piatti/grigliata-mazzancolle.webp" },
    { n:"Tagliata di Tonno alla Ligure", img:"image/piatti/tagliata-tonno.webp" },
    { n:"Polpo alla Diavola", img:"image/piatti/polpo-alla-diavola.webp" },
    { group:"Pescato al Forno", d:"In base al pescato.", items:[
      { n:"Orata", img:"image/piatti/pesce-al-forno.webp" },
      { n:"Branzino", img:"image/piatti/branzino.webp" }
    ] }
  ],
  dolci: [
    { n:"Sorbetto al Limone", img:"image/piatti/sorbetto-limone.webp" },
    { n:"Sorbetto alla Mela", img:"image/piatti/sorbetto-mela.webp" },
    { n:"Sorbetto al Mandarino", img:"image/piatti/sorbetto-mandarino.webp" },
    { n:"Crema Catalana flambè", img:"image/piatti/crema-catalana.webp" },
    { n:"Flan al Cioccolato con cuore caldo", img:"image/piatti/tortino-cioccolato-3.webp" },
    { n:"Gelato alla Crema dei Medici con frutti di bosco freschi", img:"image/piatti/gelato-crema-medici.webp" }
  ]
};
