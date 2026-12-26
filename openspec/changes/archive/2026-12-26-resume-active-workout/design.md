# Design

## Context

Vedi la motivazione in `proposal.md`. In `useActiveSession`, `completeSet` aggiorna React prima di attendere `saveSessionExercises`, che riscrive l'array completo. Il rifiuto della scrittura lascia visibili valori non confermati. Gli altri aggiornamenti dell'array possono partire da copie superate. `useSessionDraft` conserva solo lo stato di interfaccia in memoria.

`findActiveSession` filtra per `endedAt == null`, ordina per `startedAt` e prende un documento. Il repository non dichiara indici composti. Un errore della query è una possibile causa da verificare sul servizio distribuito. Il codice non gestisce il rifiuto e le due pagine ignorano `loading`. La pagina iniziale è Routine anche nell'app installata. La barra di navigazione mostra già l'indicatore di attività.

## Goals / Non-Goals

- Avere un solo stato di sessione per account nel provider, separando conferma del server, invii in attesa e campi dell'interfaccia.
- Mantenere leggibili i documenti esistenti e limitare le letture alle sessioni aperte e ai documenti interessati dalle scritture.
- Escludere la sincronizzazione in tempo reale fra dispositivi, il salvataggio locale di tutto l'allenamento e la persistenza delle bozze di modifica. Conservare il comportamento di timer e campi durante la navigazione interna.

## Decisions

### 1. Verifica online e avvio esclusivo

`SessionProvider` espone ricerca in corso, errore recuperabile, assenza confermata e sessione attiva. Al cambio di UID azzera lo stato visibile e invalida le risposte vecchie mediante la versione della richiesta, anche dopo un nuovo tentativo o una conclusione. La verifica parte dopo l'autenticazione. Leggere dal server evita di interpretare una cache vuota come esito negativo.

In `sessionsApi` usare un documento `users/{uid}/state/activeSession` con `sessionId`. Se manca o punta a una sessione assente o conclusa, interrogare il server con il solo filtro `endedAt == null` e ordinare le aperte in memoria per inizio decrescente, poi per ID per sciogliere le parità. Si evita la dipendenza dalla query composta e si recuperano le vecchie sessioni. In transazione rileggere il riferimento e la candidata prima di associarli. Se lo stato cambia durante la verifica, ripetere la lettura. Non cancellare i documenti pregressi.

Dopo una verifica negativa, avvio libero e da routine usano la stessa transazione. Leggere di nuovo il riferimento, creare il documento sessione con ID predisposto e scrivere il riferimento insieme solo se ancora libero. Se occupato, ricaricare l'attiva. Omettere i campi opzionali assenti, in particolare `targetWeight`. Bloccare subito i doppi tocchi. Il solo blocco dei pulsanti lascerebbe competere due schede. Alla conclusione verificare il riferimento, la sessione e la versione dei dati, scrivere `endedAt` e liberare il riferimento atomicamente. Ripetere la ricerca prima di riabilitare gli avvii. Se manca la risposta, rileggere lo stesso documento per verificare l'esito.

### 2. Un invio persistente per ogni serie

Al tocco generare una volta un ID casuale univoco e fissare `completedAt`. Prima di attendere la rete scrivere in `localStorage` una voce per invio, con chiave versionata per progetto, UID, sessione e ID invio. Conservare posizione ed ID esercizio, peso, ripetizioni, recupero e orario. La posizione distingue le occorrenze ripetute dello stesso esercizio, dato che gli esercizi si possono solo accodare. Accettare serie solo su esercizi già salvati. L'accesso sincrono riduce la finestra di perdita al momento della chiusura. Una scrittura al solo evento di uscita sarebbe troppo tardiva e la cache persistente generale di Firestore conserverebbe dati estranei all'invio.

Mostrare subito la riga in attesa e iniziare l'invio. Al riavvio online leggere e validare solo le voci dell'UID autenticato e riconciliarle col rispettivo documento anche se l'utente resta su Routine. Ordinare gli invii per sequenza di inserimento, conservata localmente per sessione. Riprovare anche al ritorno della rete e su «Riprova», con un solo tentativo in corso per ID. Tenere un errore visibile dopo un fallimento, senza cicli di richieste. Se la memoria locale è indisponibile, mantenere l'invio in memoria, segnalare il limite e procedere subito online.

### 3. Scritture ordinate e ripetibili

Per ogni invio usare una transazione sul documento sessione. Leggere prima gli ID già applicati in `appliedSubmissionIds` (assente equivale a lista vuota). Se l'ID esiste, restituire lo stato corrente senza scrivere. Altrimenti verificare sessione aperta ed esercizio, aggiungere la serie ai dati letti con il prossimo numero e registrare l'ID nello stesso aggiornamento. Conservare gli ID anche se la serie viene eliminata, per evitare che un vecchio tentativo la reinserisca. Confrontare solo peso e ripetizioni confonderebbe serie legittime uguali. Rimuovere la voce locale dopo la conferma o il riconoscimento del tentativo già applicato.

Serializzare nel provider le mutazioni per sessione. Derivare la vista dall'ultima risposta confermata e dalle operazioni pendenti, escludendo gli ID già applicati. Incrementare una revisione delle modifiche agli esercizi (valore iniziale zero) nella stessa transazione. Aggiunta esercizio, recupero, modifica, eliminazione e annullamento usano la stessa disciplina e le funzioni pure esistenti. Se la revisione di una modifica posizionale è superata, ricaricare e chiedere di verificare la riga prima di ritentare. Mantenere «Annulla» disponibile per i cinque secondi previsti anche durante la scrittura. Salvare le note come aggiornamento del solo campo su sessione aperta. Evitare che la risposta di una scrittura ripristini una copia precedente di altri campi.

### 4. Pagina iniziale, ripresa e termine

`RoutinesPage` mostra il riquadro di ripresa e passa a `RoutineList` l'abilitazione degli avvii, indipendente dal caricamento delle routine. `ActiveSessionPage` presenta lo stato vuoto soltanto dopo esito negativo. Entrambe mostrano stato della ricerca ed eventuali errori. «Riprendi» naviga a `/session` e riusa il provider. Il reindirizzamento automatico impedirebbe la scelta esplicita richiesta.

Calcolare conteggi, XP e avanzamento dai dati riconciliati. Eseguire effetti di completamento e avvio del timer una sola volta sul gesto originale, fuori dalle transazioni. La riapertura completa non ricrea effetti o countdown. Disabilitare «Termina» finché restano scritture o errori da risolvere. Durante la conclusione bloccare nuove modifiche, preservare la copia confermata per il riepilogo e dare precedenza al riepilogo sulla ricerca successiva. Una lettura fallita dello storico continua a escludere solo il calcolo del livello.

## Risks / Trade-offs

- [Chiusura prima della conferma] → Il recupero richiede che il browser abbia scritto e conservato la voce nello stesso profilo e sulla stessa origine. Un altro dispositivo vede solo i dati già sincronizzati.
- [Sessione assente, conclusa o esercizio incompatibile] → Se manca l'ID applicato, interrompere i tentativi automatici, mostrare al proprietario i valori non sincronizzati e consentire di rimuovere l'invio solo con conferma esplicita. Nessun trasferimento automatico alla sessione successiva.
- [Dati locali su dispositivo condiviso] → Ridurre il contenuto ai soli invii necessari e nasconderli al logout. Lo spazio del browser resta accessibile a chi controlla il profilo locale.
- [Costo] → Una transazione per serie aggiunge una lettura in condizioni normali e conserva un ID per invio. Evitare ascolti permanenti e scansioni dello storico per il recupero. Verificare anche la dimensione del documento con una sessione lunga.

## Migration Plan

1. Provare sugli emulatori sia documenti preesistenti senza metadati sia avvii concorrenti. Le regole attuali coprono il nuovo percorso per UID. Non occorre riscrivere lo storico.
2. Distribuire il frontend dopo i test e verificare da browser e icona installata la ripresa online. Ricaricare le vecchie schede prima della prova perché il client precedente ignora il riferimento.
3. Per il rollback preservare gli invii locali fino alla riconciliazione con una versione compatibile. Il client precedente legge gli array esistenti ma non ritenta gli invii e non garantisce l'esclusione degli avvii. Al ritorno alla versione aggiornata ricontrollare riferimenti obsoleti e sessioni pregresse.
