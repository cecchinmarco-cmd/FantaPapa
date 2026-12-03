# Fanta Papa — Piano operativo 224–231

3 dicembre 2026. Base dichiarata: versione 223; pubblicazione da verificare.

## Identità
Fanta Papa, Papa con una sola P iniziale, deriva da Papariccio, soprannome di un ex fantallenatore scomparso. Conservare il ricordo con rispetto. Nomi editoriali da uniformare alle denominazioni effettive e approvate; PapaGazzetta, TelePapa Uno, Novantesimo minuto. Tomaso con una sola M.

## Sequenza
- 224: verificare deploy 223, differenziare colori Admin, uniformare denominazioni, aggiornare FAQ per scouting e disponibilità e modifiche recenti; test desktop/mobile.
- 225: Lega > La nostra storia. Stagione, data, città, sede, partecipanti alla lega, presenti all'asta, assenti, remoto, viaggi, fotografie, aneddoti, fonti e stato di conferma. Dati ignoti restano ignoti. Importazione dal file storico quando disponibile, editing Admin e contributi moderati. Origini del nome e ricordo di Papariccio.
- 226: sala stampa con accesso autenticato per fantallenatori e spettatori autorizzati; dichiarazioni pre/post, limite proposto 600 caratteri, diritto di replica, consenso alla pubblicazione, moderazione, archivio, notifiche e scadenze. Nessuna dichiarazione inventata.
- 227: motore notizie deterministico, incroci tra voti, fantapunti, classifica, scontri diretti, costi, ultime cinque, WOTIF, disponibilità e valore d'asta per reparto. Distinguere infortunati, squalificati e dubbi, fonte e data aggiornamento. Pronostici con modello documentato e campione sufficiente; altrimenti niente percentuali. Ogni notizia deve conservare evidenze numeriche, stagione e giornata. Nessuna statistica inventata dall'AI.
- 228: vigilia, 3–4 pagine proposte, quattro sfide, pronostici, dichiarazioni, precedenti e infermeria.
- 229: post-giornata, 8–12 pagine proposte, copertina, quattro cronache, interviste, rubriche dinamiche, WOTIF, Ospedale Papa, ultime parole famose, confronto pronostici/risultati. Archivio ed esportazione PDF per entrambe. Recuperare edizione precedente prima di ridefinire grafica.
- 230: automazione idempotente legata alle giornate reali, non ai giorni fissi. Vigilia prima della prima gara, post dopo voti definitivi e finestra interviste, preferibilmente primo giorno senza partite (martedì se possibile). Bozze, validazione schema, fallback deterministico, rigenerazione singola rubrica, approvazione Admin e notifiche. Non sovrascrivere edizioni pubblicate.
- 231: grafica definitiva PDF, test mobile/desktop, FAQ/manuale e backup.

## Regole di rilascio
Verificare codice e test esistenti prima delle modifiche; piccoli commit, test di regressione su formazioni/calcolo/classifica/autorizzazioni, verifica workflow e pubblicazione effettiva Cloudflare. Aggiornare FAQ in ogni versione funzionale, senza documentare come attive funzioni ancora non disponibili. Conservare dati esistenti e predisporre rollback. Separare dati, calcoli, scrittura editoriale e impaginazione. Le denominazioni delle nuove rubriche, limiti e paginazione sono proposte da affinare. Non attribuire citazioni inventate né pubblicare dati personali o immagini senza autorizzazione appropriata.

## Stato
Piano documentato; nessuna funzionalità implementata da questo commit. Da acquisire file sedi e prima edizione del giornale. Verifica deploy e analisi codice ancora necessarie.
