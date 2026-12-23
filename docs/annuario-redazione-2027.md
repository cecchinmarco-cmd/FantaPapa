# Annuario solare e PapaGazzetta — continuità 2027

## Annuario
- L'anno di un incontro è quello dell'inizio della giornata nel calendario Europe/Rome, non quello della convalida. I dati della stagione 2026/27 si ripartiscono fra 2026 e 2027 senza azzerare dati agonistici.
- Filtri anno corrente, anno precedente e anno successivo; campionato, playoff e insieme. I punti di classifica (3/1/0) non includono i playoff. I vincitori storici recuperati non autorizzano a inventare fantagol o fantapunti.
- Prima della successiva stagione: archiviare i risultati e le date in un archivio persistente con chiave stagione/fase/giornata/incontro; conservare fonte, grado di verifica, eventuale esito del turno, FG e FP distinti. Migrare e verificare conteggi prima di svuotare le tabelle operative della stagione. Integrare i playoff correnti quando saranno registrati ufficialmente. Non far dipendere la storia da un reset dei contatori.
- I confronti annuali con copertura diseguale vanno qualificati. Il 2026 conserva i limiti dei dati recuperati, senza completamenti stimati. Giornate senza data non sono attribuite a un anno.

## PapaGazzetta
Stato rilevato: dossier amministrativo già disponibile; motore AI di vigilia/dopogara; archivio, PDF, cron ogni 15 minuti. Il cron attuale esclude esplicitamente le finestre settimanali unificate da G4: non equivale a una redazione settimanale funzionante automaticamente. La nuova edizione di Natale è riferimento per maggiore varietà editoriale, non un modello da ricostruire ogni settimana.

Prossimo lavoro:
1. Dossier JSON unico alla chiusura della sala stampa: dati convalidati, tabellini, statistiche annuali e stagionali, What If, mercato, precedenti, interviste approvate, calendario e disponibilità. Congelare lo snapshot con versione e ora.
2. Una sola bozza settimanale, con dopogara e prossima vigilia; generarla dopo la chiusura effettiva, con protezione contro duplicati e modifiche ai risultati.
3. Scrittura autonoma su dati verificati; selezione libera della notizia principale e delle rubriche; ritagli originali solo se disponibili e autorizzati. Non inventare dichiarazioni, pagelle o foto documentarie. Richiedere contributi speciali soltanto quando necessari.
4. Motore di impaginazione originale e riutilizzabile: testata e palette stabili, gabbie diverse (copertina, quattro cronache, statistiche, interviste, speciale su doppia apertura); PDF e lettore mobile della stessa edizione, con zoom. Verifiche layout e font, selezionabilità dei numeri, impaginazione leggibile.
5. Inizialmente redazione automatica con approvazione pubblicazione dell'admin; accettazione su una nuova giornata reale senza ricostruzione manuale. Non attivare pubblicazione automatica prima delle verifiche. Edizioni archiviate per stagione/giornata con rettifiche versionate.
