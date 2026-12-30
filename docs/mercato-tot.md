# Mercato — prima integrazione 247.92

- Rose e Mercato → Mercato: Trasferimenti, Fantarose, Quotazioni, Archivio, Asta di riparazione; collegamento da Scouting.
- Admin: carica TOT integrale, controlla il confronto, archivia. Il server registra l'ora di acquisizione italiana; non è l'ora di aggiornamento dichiarata dalla fonte. Non serve convalidare la giornata.
- Ogni acquisizione conserva righe originali normalizzate e differenze rispetto alla precedente (oppure ultimo TOT ufficiale se già presente). Senza base non si presentano nuovi arrivi come accertati. Il controllo segnala anche differenze rispetto alle rose di lega. Confronto per ID; ruoli e assenze richiedono verifica; nessuna notizia di cessione inventata.
- Scouting usa l'ultima acquisizione mercato per club e quotazione; conserva lo storico delle prestazioni. Gli assenti dal file non appaiono tra i liberi disponibili.
- L'importazione non modifica le rose ufficiali, gli ordini formazione, il motore voti/risultati o lo storico. Il passaggio successivo deve introdurre variazioni effettive per giornata e gestire le uscite confermate con presenze nulle senza rimuovere i posti nelle rose, verificando simulazioni, voti e convalida. Asta non abilitata.
- Nessun processo di accesso esterno ricorrente attivo.
