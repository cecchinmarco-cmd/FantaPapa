# Mercato — prima integrazione 247.92

- Rose e Mercato → Mercato: Trasferimenti, Fantarose, Quotazioni, Archivio, Asta di riparazione; collegamento da Scouting.
- Admin: carica TOT integrale, controlla il confronto, archivia. Il server registra l'ora di acquisizione italiana; non è l'ora di aggiornamento dichiarata dalla fonte. Non serve convalidare la giornata.
- Ogni acquisizione conserva righe originali normalizzate e differenze rispetto alla precedente (oppure ultimo TOT ufficiale se già presente). Senza base non si presentano nuovi arrivi come accertati. Il controllo segnala anche differenze rispetto alle rose di lega. Confronto per ID; ruoli e assenze richiedono verifica; nessuna notizia di cessione inventata.
- Scouting usa l'ultima acquisizione mercato per club e quotazione; conserva lo storico delle prestazioni. Gli assenti dal file non appaiono tra i liberi disponibili.
- L'importazione non modifica le rose ufficiali, gli ordini formazione, il motore voti/risultati o lo storico. Il passaggio successivo deve introdurre variazioni effettive per giornata e gestire le uscite confermate con presenze nulle senza rimuovere i posti nelle rose, verificando simulazioni, voti e convalida. Asta non abilitata.
- Nessun processo di accesso esterno ricorrente attivo.

## 247.95
- Consultazione: una tabella con ruolo, provenienza, destinazione, fantallenatore attuale e data rilevata; filtri combinabili per tipo, ruolo, proprietario (anche solo i miei o tutti quelli in rosa), data, nome. Le quotazioni rimangono in Scouting. L'asta ha una sezione separata.
- La consultazione segue il permesso Rose e Mercato; anche il collaboratore consulta con questo permesso, ma importazione/pubblicazione soltanto per amministratore. Il server applica lo stesso controllo. La FAQ spiega la distinzione tra movimento rilevato e da verificare.
- Ogni futura modifica deve includere verifica di FAQ, navigazione/visibilità e autorizzazioni server per admin, collaboratori, fantallenatori e ospiti.

## 247.96
- La vista iniziale mostra tutti i calciatori dell'ultimo elenco completo disponibile, con squadra e fantallenatore. Senza TOT mercato usa l'ultimo TOT ufficiale oppure l'ultimo elenco completo dello Scouting (indica la giornata); se non esistono, mostra esplicitamente le sole rose FantaPapa come elenco parziale.
- Il filtro per data è limitato ai movimenti rilevati; non indica la data ufficiale di trasferimento. Il primo TOT mercato può confrontarsi con l'elenco completo già archiviato. Un elenco mancante non è un'uscita confermata.
- Aggiornata FAQ; permessi invariati, senza modifiche alle rose storiche o ai risultati.

## 247.97
- Corretto il rendering dell'elenco (mappa squadre locale) e l'abbinamento fra ID interni e ID Gazzetta per nome univoco, ruolo e squadra. Un ID numerico coincidente da solo non identifica un calciatore; un nome non abbinato non prova una cessione. In Admin si mostra il conteggio degli abbinamenti.
- Le date e gli orari delle future basi di confronto sono registrati nel riepilogo. La data di acquisizione non è la data ufficiale del trasferimento.
- FAQ aggiornata; medesimi permessi. Nessun aggiornamento distruttivo delle rose o dei dati storici.
