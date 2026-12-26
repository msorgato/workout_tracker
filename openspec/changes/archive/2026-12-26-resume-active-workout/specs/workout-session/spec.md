# Spec Delta

## MODIFIED Requirements

### Requirement: Avvio di una sessione senza routine

Il sistema SHALL permettere di avviare una sessione di allenamento libera, quando ha verificato che non esistono altri allenamenti aperti, senza partire da una routine, aggiungendo esercizi manualmente durante la sessione.

#### Scenario: Avvio sessione libera

- **WHEN** non ci sono sessioni aperte e l'utente avvia una nuova sessione senza selezionare una routine
- **THEN** il sistema crea una sessione con `startedAt` valorizzato, `routineId`/`routineName` assenti e un elenco esercizi vuoto, modificabile durante la sessione

#### Scenario: Allenamento già in corso
- **WHEN** l'utente vuole iniziare una sessione libera e ha già una sessione aperta, anche senza serie
- **THEN** l'app lo invita a riprenderla e terminarla prima di iniziarne un'altra e non crea una nuova sessione

#### Scenario: Avvii contemporanei
- **WHEN** due richieste di avvio libero o da routine arrivano insieme per lo stesso utente
- **THEN** viene aperta una sola nuova sessione e l'altra richiesta rimanda alla sessione già aperta

### Requirement: Persistenza incrementale delle serie completate

Il sistema SHALL avviare immediatamente la scrittura su Firestore di ogni serie completata durante la sessione attiva, senza attendere la chiusura della sessione. Il sistema SHALL distinguere una serie in attesa di conferma da una salvata o da ritentare.

#### Scenario: Completamento di una serie

- **WHEN** l'utente registra il completamento di una serie (peso, ripetizioni) per un esercizio della sessione attiva
- **THEN** il sistema aggiorna immediatamente il documento della sessione su Firestore con la nuova serie (setNumber, weight, reps, restSeconds, completedAt)

#### Scenario: Chiusura anticipata dell'app durante una sessione

- **WHEN** l'app viene chiusa o ricaricata dopo che una o più serie sono state confermate da Firestore ma prima della chiusura della sessione
- **THEN** le serie già completate risultano presenti nel documento sessione su Firestore e non vengono perse

#### Scenario: Chiusura prima della conferma
- **WHEN** l'utente invia una serie, chiude l'app prima della risposta e la riapre online con lo stesso account e gli stessi dati del browser
- **THEN** se la sessione è ancora aperta, l'app recupera l'invio e lo completa automaticamente nello stesso esercizio con peso, ripetizioni, recupero e orario originari

#### Scenario: Risposta persa dopo il salvataggio
- **WHEN** la scrittura è riuscita ma l'app viene chiusa prima di ricevere la conferma e ritenta l'invio
- **THEN** la serie compare una sola volta e non viene assegnato un secondo incremento di XP né avviato un altro recupero

#### Scenario: Due serie con gli stessi valori
- **WHEN** l'utente invia intenzionalmente due serie da 60 kg per 10 ripetizioni nello stesso esercizio
- **THEN** entrambe restano registrate in ordine con numeri distinti anche dopo una riapertura

#### Scenario: Errore di invio
- **WHEN** Firestore rifiuta il salvataggio di una serie
- **THEN** la serie resta visibile come non salvata con «Riprova» e l'utente può ritentare senza reinserire i valori o perdere le serie precedenti

#### Scenario: Correzione successiva al salvataggio
- **WHEN** una serie già ricevuta dal cloud è stata corretta o eliminata e il dispositivo ritenta l'invio originale
- **THEN** la correzione resta valida o la serie resta eliminata

### Requirement: Chiusura della sessione

Il sistema SHALL permettere di terminare una sessione attiva, marcandola come conclusa solo dopo la conferma delle modifiche in corso.

#### Scenario: Terminazione della sessione

- **WHEN** l'utente termina la sessione attiva
- **THEN** il sistema aggiorna il documento sessione impostando `endedAt` e la sessione non è più modificabile come "attiva"

#### Scenario: Note opzionali alla chiusura

- **WHEN** l'utente aggiunge una nota testuale alla sessione prima o durante la chiusura
- **THEN** il sistema salva il testo nel campo `notes` del documento sessione

#### Scenario: Ultima serie ancora da salvare
- **WHEN** c'è una scrittura in corso o da ritentare per la sessione
- **THEN** «Termina» resta disabilitato con una spiegazione e la sessione rimane aperta fino al salvataggio e alla successiva scelta di terminarla

#### Scenario: Chiusura non confermata
- **WHEN** il salvataggio della fine dell'allenamento fallisce
- **THEN** l'app segnala l'errore, permette di verificare e riprovare e non presenta un riepilogo di successo senza conferma

### Requirement: Precompilazione del peso dal carico target
Il sistema SHALL precompilare il campo peso della prima serie con il `targetWeight` configurato per l'esercizio (dalla routine di partenza), quando presente, lasciandolo comunque modificabile dall'utente prima di confermare la serie.

Per le serie successive, anche alla riapertura, il sistema SHALL precompilare peso e ripetizioni con i valori dell'ultima serie dello stesso esercizio nella sessione attiva, rispettando le modifiche manuali.

#### Scenario: Esercizio con carico target da routine
- **WHEN** per la prima serie l'utente inizia a loggare una serie per un esercizio che ha un `targetWeight` proveniente dalla routine di partenza
- **THEN** il sistema mostra il campo peso già precompilato con quel valore, modificabile prima di confermare

#### Scenario: Esercizio senza carico target
- **WHEN** per la prima serie l'esercizio della sessione attiva non ha alcun `targetWeight` associato
- **THEN** il sistema mostra il campo peso vuoto, senza alterare il resto dell'interfaccia

#### Scenario: Ripresa con serie registrate
- **WHEN** l'utente riprende un esercizio con carico target di 50 kg e ultima serie registrata da 62,5 kg per 8 ripetizioni
- **THEN** i campi mostrano 62,5 kg e 8 ripetizioni e la conferma senza modifiche registra gli stessi valori

#### Scenario: Esercizi distinti e valori modificati
- **WHEN** l'utente modifica uno dei campi della prossima serie o lo svuota
- **THEN** il campo mantiene la modifica e ogni altro campo non modificato conserva il valore dell'ultima serie del proprio esercizio, anche a 0 kg

## ADDED Requirements

### Requirement: Ripristino della sessione attiva dal cloud

Il sistema SHALL recuperare per l'utente autenticato la sessione ancora aperta, libera o da routine, con la sua identità e i progressi salvati, anche da un altro dispositivo online. La ripresa SHALL mantenere l'orario di inizio, la routine associata, gli esercizi ordinati, i target presenti, le serie e le note salvate.

#### Scenario: Ripresa da routine
- **WHEN** l'utente riprende una sessione con 2 serie su 4 di panca e un esercizio aggiunto manualmente dopo che la routine è cambiata
- **THEN** ritrova entrambi gli esercizi, i valori originali delle due serie, l'avanzamento 2/4 e gli XP corrispondenti e può registrare la serie 3 nello stesso allenamento

#### Scenario: Ripresa libera
- **WHEN** l'utente ricarica Sessione dopo aver aggiunto un esercizio, salvato una serie e una nota in un allenamento libero
- **THEN** ritrova esercizio, serie e nota senza vincoli di routine e può continuare l'allenamento

#### Scenario: Più allenamenti rimasti aperti
- **WHEN** esistono più sessioni pregresse aperte
- **THEN** viene proposta la più recente per data di inizio e, dopo la sua conclusione, viene proposta la successiva senza cancellare o concludere automaticamente le altre

#### Scenario: Sessione conclusa
- **WHEN** l'utente riapre l'app dopo aver terminato con successo l'allenamento
- **THEN** l'allenamento compare una sola volta nello storico e non viene più offerto per la ripresa

#### Scenario: Invio relativo a una sessione ormai conclusa
- **WHEN** alla riapertura rimane una serie locale mai ricevuta dal cloud e la sessione è stata terminata altrove
- **THEN** l'app segnala la mancata sincronizzazione con i valori della serie, lascia invariato lo storico e non attribuisce la serie a un altro allenamento
