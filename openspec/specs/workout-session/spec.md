# workout-session Specification

## Purpose
TBD - created by archiving change mobile-first-redesign. Update Purpose after archive.

## Requirements

### Requirement: Stepper per peso e ripetizioni
Il sistema SHALL offrire, per ogni esercizio della sessione attiva, controlli di incremento/decremento per peso e ripetizioni affiancati al valore modificabile. Il peso SHALL variare a passi di 2,5 kg e le ripetizioni di 1, senza mai scendere sotto zero.

#### Scenario: Incremento del peso
- **WHEN** il peso mostrato è 40 kg e l'utente tocca "+"
- **THEN** il peso diventa 42,5 kg

#### Scenario: Limite inferiore
- **WHEN** le ripetizioni sono 0 e l'utente tocca "−"
- **THEN** le ripetizioni restano 0

#### Scenario: Inserimento diretto
- **WHEN** l'utente tocca il valore del peso e digita 57,5
- **THEN** il peso registrato alla serie successiva è 57,5 kg

### Requirement: Azione di completamento serie prominente
Il sistema SHALL mostrare l'azione "Serie completata" come pulsante a tutta larghezza della card esercizio, con il numero della serie che si sta per registrare.

#### Scenario: Seconda serie
- **WHEN** l'esercizio ha già una serie registrata
- **THEN** il pulsante riporta l'indicazione della serie 2 e occupa l'intera larghezza della card

### Requirement: Serie registrate leggibili
Il sistema SHALL elencare le serie già completate di ciascun esercizio come righe distinte con numero di serie, peso e ripetizioni ben separati e leggibili a colpo d'occhio.

#### Scenario: Esercizio con tre serie
- **WHEN** un esercizio ha tre serie registrate
- **THEN** sono mostrate tre righe ordinate, ognuna con numero serie, peso in kg e ripetizioni, e l'ultima serie registrata è evidenziata

### Requirement: Promemoria postura nella card esercizio
Il sistema SHALL mostrare, nella card di ogni esercizio della sessione attiva, il primo consiglio della categoria Postura (se esiste) in forma compatta, visibile senza ulteriori interazioni.

#### Scenario: Esercizio con tip di postura
- **WHEN** l'utente apre la sessione con un esercizio che ha tips di Postura
- **THEN** la card mostra il primo tip di Postura sotto il nome dell'esercizio

#### Scenario: Esercizio senza tip di postura
- **WHEN** l'esercizio non ha tips di Postura
- **THEN** la card non mostra alcun promemoria compatto

### Requirement: Pannello tips nella card esercizio
Il sistema SHALL offrire, nella card di ogni esercizio della sessione attiva, un controllo "Tips" che apre e chiude un pannello con tutti i tips dell'esercizio, senza interrompere la registrazione delle serie né il timer di recupero.

#### Scenario: Apertura del pannello
- **WHEN** l'utente tocca "Tips" nella card di un esercizio
- **THEN** il pannello si apre nella card mostrando i tips per categoria e i valori già inseriti per peso e ripetizioni restano invariati

#### Scenario: Indicazione di tips disponibili
- **WHEN** un esercizio ha almeno un tip
- **THEN** il controllo "Tips" mostra il numero di tips disponibili

#### Scenario: Durante il recupero
- **WHEN** il timer di recupero è attivo e l'utente apre il pannello tips
- **THEN** il timer continua a funzionare e resta visibile

#### Scenario: Aggiunta dalla sessione
- **WHEN** l'utente apre il pannello di un esercizio senza tips e aggiunge un tip personale
- **THEN** il tip viene salvato e compare nel pannello della card

### Requirement: Serie target ereditate dalla routine
Il sistema SHALL copiare nella sessione, per ogni esercizio di una sessione avviata da routine, il numero di serie previste dalla routine; gli esercizi senza serie previste (sessione libera, esercizi aggiunti in corso, sessioni già in corso senza questo dato) SHALL restare senza limite.

#### Scenario: Avvio da routine
- **WHEN** l'utente avvia una sessione da una routine in cui "Panca piana" prevede 4 serie
- **THEN** l'esercizio nella sessione ha 4 serie previste

#### Scenario: Sessione libera
- **WHEN** l'utente avvia una sessione libera e aggiunge un esercizio
- **THEN** l'esercizio non ha serie previste e non mostra alcun limite

#### Scenario: Sessione già in corso senza serie previste
- **WHEN** l'utente riapre una sessione creata prima dell'introduzione delle serie previste
- **THEN** gli esercizi funzionano come prima, senza limite e senza indicatore di avanzamento

### Requirement: Indicatore di avanzamento delle serie
Il sistema SHALL mostrare nella card di un esercizio con serie previste il numero di serie completate rispetto a quelle previste.

#### Scenario: Seconda serie di quattro
- **WHEN** l'esercizio prevede 4 serie e ne ha una completata
- **THEN** la card mostra l'avanzamento 1/4 e il pulsante "Serie 2 completata"

### Requirement: Esercizio completato al raggiungimento delle serie previste
Il sistema SHALL considerare completato un esercizio quando il numero di serie registrate raggiunge quello previsto, mostrando lo stato "Completato" e nascondendo il pulsante principale di completamento serie.

#### Scenario: Ultima serie registrata
- **WHEN** l'utente registra la quarta serie di un esercizio che ne prevede 4
- **THEN** la card mostra "Completato 4/4" e non offre più il pulsante "Serie 5 completata"

#### Scenario: Completamento dopo ricaricamento
- **WHEN** l'utente ricarica l'app durante una sessione in cui un esercizio ha già tutte le serie previste
- **THEN** l'esercizio risulta ancora completato

### Requirement: Serie extra volontarie
Il sistema SHALL consentire di registrare serie oltre quelle previste solo dopo che l'utente ha scelto esplicitamente "Aggiungi serie extra", e SHALL indicare le serie oltre il target come extra.

#### Scenario: Aggiunta di una serie extra
- **WHEN** l'esercizio è completato e l'utente tocca "Aggiungi serie extra"
- **THEN** compare di nuovo il pulsante di completamento serie e, dopo averlo usato, la card mostra 5/4 con la serie indicata come extra

#### Scenario: Nessuna serie involontaria
- **WHEN** l'esercizio è completato e l'utente non tocca "Aggiungi serie extra"
- **THEN** non è possibile registrare altre serie su quell'esercizio

### Requirement: Valori di peso e ripetizioni sempre leggibili
Il sistema SHALL mostrare il valore di peso e di ripetizioni per intero, comprese le cifre decimali (es. "142,5" o "42.5"), senza troncarlo, con una larghezza di schermo a partire da 320px.

#### Scenario: Peso con decimali su schermo stretto
- **WHEN** il peso è 142.5 kg su uno schermo largo 320px
- **THEN** il campo peso mostra tutte le cifre, incluso il decimale

#### Scenario: Incremento di 2,5 kg
- **WHEN** il peso mostrato è 40 e l'utente tocca "+"
- **THEN** il campo mostra 42.5 per intero, non "42."

### Requirement: Feedback XP alla serie completata
Il sistema SHALL mostrare, subito dopo la registrazione di una serie, un indicatore "+10 XP" animato (breve, che si dissolve) e un'evidenziazione momentanea della riga della serie appena aggiunta.

#### Scenario: Serie registrata
- **WHEN** l'utente completa una serie
- **THEN** compare "+10 XP" vicino al pulsante di completamento e la nuova riga della serie viene evidenziata per un istante

#### Scenario: Movimento ridotto
- **WHEN** l'utente ha attivato la preferenza "riduci movimento"
- **THEN** nessuna animazione di spostamento o scala viene eseguita e l'indicazione XP resta comunque leggibile per un istante

### Requirement: Feedback all'esercizio completato
Il sistema SHALL segnalare con un'animazione di conferma e un indicatore "+25 XP" il momento in cui un esercizio raggiunge le serie previste.

#### Scenario: Ultima serie prevista
- **WHEN** l'utente registra la quarta serie di un esercizio che ne prevede 4
- **THEN** il badge "Completato 4/4" appare con un'animazione di conferma e compare "+25 XP"

#### Scenario: Esercizio senza serie previste
- **WHEN** l'utente registra serie su un esercizio senza serie previste
- **THEN** non compare alcuna animazione di completamento né "+25 XP"

### Requirement: XP della sessione sempre visibili
Il sistema SHALL mostrare nella testata della sessione attiva il totale degli XP guadagnati nella sessione corrente, aggiornato a ogni serie ed esercizio completato (il bonus di sessione non è incluso finché la sessione è attiva).

#### Scenario: Aggiornamento del totale
- **WHEN** l'utente registra due serie e completa un esercizio da 2 serie
- **THEN** il contatore mostra 45 XP (20 + 25)

### Requirement: Riepilogo di fine sessione
Il sistema SHALL mostrare, alla conclusione di una sessione, una schermata di riepilogo con XP guadagnati (compreso il bonus di sessione), numero di serie, volume totale e avanzamento nel livello, prima di tornare allo storico.

#### Scenario: Chiusura con riepilogo
- **WHEN** l'utente termina la sessione
- **THEN** la sessione viene conclusa e compare il riepilogo con XP, serie e volume; un pulsante di chiusura porta allo storico

#### Scenario: Conteggio animato
- **WHEN** il riepilogo viene mostrato
- **THEN** gli XP guadagnati salgono da 0 al valore finale e la barra del livello si riempie dal valore precedente a quello nuovo; con "riduci movimento" compaiono direttamente i valori finali

### Requirement: Level up
Il sistema SHALL mostrare nel riepilogo un banner "LEVEL UP" con il nuovo livello quando gli XP della sessione fanno superare una soglia di livello.

#### Scenario: Soglia superata
- **WHEN** l'utente aveva 180 XP totali e termina una sessione da 105 XP
- **THEN** il riepilogo mostra "LEVEL UP" con livello 2

#### Scenario: Soglia non superata
- **WHEN** gli XP della sessione non fanno cambiare livello
- **THEN** il riepilogo mostra la barra del livello aggiornata senza banner "LEVEL UP"

### Requirement: Riepilogo resiliente agli errori
Il sistema SHALL concludere comunque la sessione e mostrare il riepilogo con gli XP della sessione, senza livello, se lo storico non può essere letto.

#### Scenario: Storico non leggibile
- **WHEN** la lettura dello storico fallisce alla chiusura
- **THEN** la sessione è conclusa e il riepilogo mostra XP, serie e volume senza barra del livello né "LEVEL UP"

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

### Requirement: Aggiunta di esercizi durante la sessione attiva

Il sistema SHALL permettere di aggiungere esercizi (dalla libreria o custom) alla sessione attiva anche se non presenti nella routine di partenza.

#### Scenario: Aggiunta di un esercizio non pianificato

- **WHEN** l'utente aggiunge un esercizio alla sessione attiva che non era previsto dalla routine di partenza (o la sessione è libera)
- **THEN** il sistema include il nuovo esercizio nell'elenco `exercises` della sessione con il proprio ordine e permette di loggarne le serie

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

### Requirement: Modifica del tempo di recupero per esercizio nella sessione attiva
Il sistema SHALL permettere di impostare o modificare il tempo di recupero associato a ciascun esercizio della sessione attiva, indipendentemente dal fatto che provenga da una routine.

#### Scenario: Modifica del tempo di recupero durante la sessione
- **WHEN** l'utente modifica il valore del tempo di recupero mostrato per un esercizio della sessione attiva
- **THEN** il sistema usa il nuovo valore come durata del countdown per il completamento della prossima serie di quell'esercizio, e lo persiste sul documento sessione

#### Scenario: Esercizio senza target di recupero da routine
- **WHEN** l'utente aggiunge un esercizio alla sessione attiva senza un target di recupero proveniente da una routine (sessione libera, o esercizio non pianificato)
- **THEN** il sistema propone un tempo di recupero di default di 90 secondi per quell'esercizio, modificabile dall'utente prima del completamento della prima serie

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

### Requirement: Stato della sessione conservato durante la navigazione
Il sistema SHALL conservare lo stato a video della sessione attiva quando l'utente passa a un'altra sezione e torna alla Sessione: timer di recupero in corso, valori di peso e ripetizioni digitati e non ancora confermati, serie extra sbloccate. Il countdown del recupero SHALL proseguire in tempo reale anche mentre l'utente è in un'altra sezione. Lo stato SHALL essere azzerato alla chiusura della sessione.

#### Scenario: Valori digitati conservati
- **WHEN** l'utente digita peso e ripetizioni di un esercizio senza confermare la serie, apre il Profilo e torna alla Sessione
- **THEN** i campi mostrano ancora i valori digitati

#### Scenario: Recupero in corso conservato
- **WHEN** l'utente completa una serie con recupero di 90 secondi, apre il Profilo dopo 20 secondi e torna alla Sessione dopo 30 secondi
- **THEN** il timer di recupero è visibile e mostra circa 40 secondi rimanenti, senza ripartire da 90

#### Scenario: Recupero scaduto durante l'assenza
- **WHEN** il recupero scade mentre l'utente è in un'altra sezione e poi torna alla Sessione
- **THEN** il timer non è più mostrato e la sessione resta utilizzabile, senza suono né vibrazione ritardati

#### Scenario: Serie extra sbloccata conservata
- **WHEN** l'utente tocca "Aggiungi serie extra" su un esercizio completato, naviga altrove e torna alla Sessione
- **THEN** l'esercizio consente ancora di registrare la serie extra

#### Scenario: Stato azzerato alla chiusura
- **WHEN** l'utente termina la sessione e ne avvia una nuova
- **THEN** la nuova sessione parte senza timer, valori digitati o serie extra sbloccate della precedente

### Requirement: Valori di routine ricavati da una sessione
Il sistema SHALL ricavare i valori di routine di un esercizio con almeno una serie registrata così: serie = serie registrate; carico = carico più alto usato; ripetizioni = quelle della serie con il carico più alto (a parità, il valore più alto); recupero = recupero impostato per l'esercizio nella sessione, o 90 secondi.

#### Scenario: Esercizio senza serie
- **WHEN** un esercizio della sessione non ha serie registrate
- **THEN** non produce valori di routine

#### Scenario: Recupero mai impostato
- **WHEN** l'utente non ha mai cambiato il recupero di un esercizio aggiunto in una sessione libera
- **THEN** il recupero ricavato è 90 secondi

#### Scenario: Carichi diversi tra le serie
- **WHEN** un esercizio ha le serie 60 kg × 10, 62,5 kg × 8 e 62,5 kg × 9
- **THEN** i valori ricavati sono 3 serie, carico 62,5 kg e 9 ripetizioni

#### Scenario: Esercizio a corpo libero
- **WHEN** tutte le serie di un esercizio sono registrate con carico 0
- **THEN** i valori ricavati non contengono un carico target e le ripetizioni sono le più alte registrate

### Requirement: Salvataggio di una sessione libera come routine
Il sistema SHALL offrire, nel riepilogo di fine sessione di una sessione libera con almeno una serie registrata, l'azione "Salva come routine". L'azione SHALL aprire il modulo di creazione routine già compilato con gli esercizi che hanno almeno una serie, nell'ordine della sessione e con i valori ricavati dalla sessione; il nome è da inserire. L'utente SHALL poter modificare tutti i campi prima di salvare. L'azione SHALL NOT comparire nel riepilogo di una sessione avviata da una routine.

#### Scenario: Creazione della routine
- **WHEN** l'utente termina una sessione libera con due esercizi registrati, tocca "Salva come routine", inserisce il nome "Gambe" e salva
- **THEN** viene creata la routine "Gambe" con i due esercizi e i valori ricavati dalla sessione, e l'utente vede l'elenco delle routine con la nuova routine

#### Scenario: Esercizi senza serie esclusi
- **WHEN** la sessione libera contiene un esercizio aggiunto ma senza serie registrate
- **THEN** quell'esercizio non compare nel modulo precompilato

#### Scenario: Annullamento
- **WHEN** l'utente apre il modulo precompilato e tocca "Annulla"
- **THEN** torna al riepilogo di fine sessione e nessuna routine viene creata

#### Scenario: Sessione libera vuota
- **WHEN** l'utente termina una sessione libera senza nessuna serie registrata
- **THEN** il riepilogo non mostra l'azione "Salva come routine"

#### Scenario: Sessione da routine
- **WHEN** l'utente termina una sessione avviata da una routine
- **THEN** il riepilogo non mostra l'azione "Salva come routine"

#### Scenario: Salvataggio non riuscito
- **WHEN** la creazione della routine fallisce
- **THEN** il modulo resta aperto con i dati inseriti e mostra un messaggio di errore

### Requirement: Proposta di aggiornamento della routine a fine sessione
Il sistema SHALL confrontare, alla fine di una sessione avviata da una routine, i valori ricavati dalla sessione con i target della routine salvata e, se ci sono differenze, mostrare nel riepilogo il riquadro "Aggiorna la routine" con l'elenco delle differenze. Sono differenze: carico, serie, ripetizioni o recupero diversi dal target, ed esercizi aggiunti in sessione con almeno una serie.

#### Scenario: Carico aumentato
- **WHEN** la routine prevede panca piana 3 × 10 a 60 kg e nella sessione l'utente fa 3 serie da 10 a 62,5 kg
- **THEN** il riquadro propone "Panca piana: carico 60 → 62,5 kg" e, salvando, la routine riporta 62,5 kg per la panca piana

#### Scenario: Serie in più e recupero cambiato
- **WHEN** l'utente fa una serie extra rispetto alle 3 previste e cambia il recupero da 90 a 120 secondi
- **THEN** il riquadro propone separatamente "serie 3 → 4" e "recupero 90 → 120 s"

#### Scenario: Esercizio aggiunto
- **WHEN** durante la sessione l'utente aggiunge un esercizio non previsto e registra 3 serie
- **THEN** il riquadro propone di aggiungerlo alla routine con i valori ricavati e, salvando, l'esercizio compare in coda

#### Scenario: Esercizio saltato
- **WHEN** un esercizio della routine non ha nessuna serie registrata
- **THEN** il riquadro non propone modifiche per quell'esercizio e la routine lo mantiene invariato

#### Scenario: Nessuna differenza
- **WHEN** i valori ricavati coincidono con tutti i target della routine e non ci sono esercizi aggiunti
- **THEN** il riepilogo non mostra il riquadro

#### Scenario: Routine non più disponibile
- **WHEN** la routine di partenza è stata eliminata o non si riesce a leggerla
- **THEN** il riepilogo non mostra il riquadro e resta utilizzabile

### Requirement: Applicazione selettiva delle differenze alla routine
Il sistema SHALL rendere ogni differenza del riquadro "Aggiorna la routine" selezionabile singolarmente, selezionata di default. "Salva nella routine" SHALL applicare solo le differenze selezionate, accodando gli esercizi aggiunti, e lasciare invariato tutto il resto della routine.

#### Scenario: Selezione parziale
- **WHEN** il riquadro propone il nuovo carico e la serie in più e l'utente deseleziona la serie in più prima di salvare
- **THEN** la routine aggiorna solo il carico e mantiene il numero di serie previsto

#### Scenario: Routine lasciata invariata
- **WHEN** l'utente tocca "Lascia invariata"
- **THEN** il riquadro si chiude e la routine non viene modificata

#### Scenario: Conferma del salvataggio
- **WHEN** l'aggiornamento della routine riesce
- **THEN** il riquadro mostra la conferma "Routine aggiornata" al posto dell'elenco

#### Scenario: Aggiornamento non riuscito
- **WHEN** il salvataggio nella routine fallisce
- **THEN** il riquadro resta aperto con le selezioni e mostra un messaggio di errore

### Requirement: Modifica di una serie registrata
Il sistema SHALL permettere di modificare peso e ripetizioni di una serie già registrata nella sessione attiva, libera o avviata da una routine. Toccando la riga della serie, la riga SHALL diventare un editor con i valori attuali, inseribili con gli stessi stepper della registrazione, e le azioni "Salva", "Annulla" ed "Elimina". Salvando, la serie SHALL cambiare peso e ripetizioni mantenendo numero, recupero e orario di completamento.

#### Scenario: Correzione del peso
- **WHEN** l'utente tocca la serie 2 registrata a 60 kg × 10, porta il peso a 62,5 e salva
- **THEN** la riga mostra 62,5 kg × 10, il volume della sessione si aggiorna e il numero della serie resta 2

#### Scenario: Correzione delle ripetizioni
- **WHEN** l'utente modifica le ripetizioni di una serie da 10 a 8 e salva
- **THEN** la riga mostra le nuove ripetizioni e gli XP della sessione non cambiano

#### Scenario: Valori non validi
- **WHEN** l'utente porta le ripetizioni a 0 o svuota il campo nell'editor
- **THEN** il pulsante "Salva" non è utilizzabile e la serie resta com'era

#### Scenario: Valori ammessi
- **WHEN** l'utente imposta ripetizioni intere maggiori di zero e un peso uguale o maggiore di zero (0 kg per il corpo libero)
- **THEN** il pulsante "Salva" è utilizzabile

#### Scenario: Annullamento della modifica
- **WHEN** l'utente cambia i valori nell'editor e tocca "Annulla"
- **THEN** l'editor si chiude e la serie mantiene i valori precedenti

#### Scenario: Una sola modifica alla volta
- **WHEN** l'editor di una serie è aperto e l'utente tocca un'altra serie
- **THEN** l'editor della prima si chiude senza salvare e si apre quello della seconda

#### Scenario: Modifica persistente
- **WHEN** l'utente salva una serie modificata e poi ricarica l'app durante la stessa sessione
- **THEN** la serie mostra i valori modificati

#### Scenario: Sessione da routine
- **WHEN** l'utente è in una sessione avviata da una routine e tocca una serie registrata
- **THEN** può modificarla ed eliminarla come in una sessione libera

#### Scenario: Sessione conclusa
- **WHEN** l'utente consulta una sessione conclusa nello storico
- **THEN** le serie non offrono modifica né eliminazione

### Requirement: Eliminazione di una serie registrata
Il sistema SHALL permettere di eliminare una serie registrata dall'editor con l'azione "Elimina". Le serie successive SHALL essere rinumerate in modo continuo a partire da 1, e volume, XP, indicatore di avanzamento e stato "Completato" dell'esercizio SHALL essere ricalcolati dalle serie rimaste.

#### Scenario: Eliminazione di una serie intermedia
- **WHEN** un esercizio ha tre serie e l'utente elimina la seconda
- **THEN** restano due serie numerate 1 e 2, con i valori delle serie 1 e 3 originali

#### Scenario: Esercizio che non è più completato
- **WHEN** un esercizio con 3 serie previste e 3 registrate perde una serie
- **THEN** l'indicatore passa da "Completato 3/3" a "Serie 2/3", il contatore XP scende di 35 (10 della serie e 25 del bonus esercizio) e compare di nuovo il pulsante per registrare la serie successiva

#### Scenario: Serie extra eliminata
- **WHEN** l'utente elimina una serie extra oltre il target
- **THEN** il contatore XP scende di 10 e l'esercizio resta completato

#### Scenario: Eliminazione persistente
- **WHEN** l'utente elimina una serie e poi ricarica l'app durante la stessa sessione
- **THEN** la serie non compare più e le altre sono rinumerate

#### Scenario: Ultima serie con recupero in corso
- **WHEN** il recupero di un esercizio è in corso e l'utente elimina l'ultima serie di quell'esercizio
- **THEN** il timer di recupero si interrompe

#### Scenario: Esercizio senza serie
- **WHEN** l'utente elimina l'unica serie di un esercizio
- **THEN** l'esercizio resta nella sessione senza serie e l'utente può registrarne di nuove

### Requirement: Annullamento dell'eliminazione di una serie
Il sistema SHALL mostrare, dopo l'eliminazione di una serie, un avviso "Serie N eliminata" con l'azione "Annulla" nella card dell'esercizio per circa 5 secondi. Toccando "Annulla" la serie SHALL tornare nella posizione originale con peso, ripetizioni, recupero e orario originali, e le serie successive SHALL essere rinumerate di conseguenza. Scaduto il tempo, o dopo una nuova eliminazione, l'eliminazione precedente SHALL diventare definitiva.

#### Scenario: Annulla entro 5 secondi
- **WHEN** l'utente elimina la serie 2 e tocca "Annulla" entro 5 secondi
- **THEN** la serie 2 torna con i valori originali, le serie dopo di lei riprendono i numeri originali e il contatore XP risale

#### Scenario: Eliminazione definitiva
- **WHEN** l'utente elimina una serie e non tocca "Annulla" per 5 secondi
- **THEN** l'avviso scompare e la serie non è più recuperabile

#### Scenario: Nuova eliminazione
- **WHEN** l'utente elimina una serie e, prima dello scadere dell'avviso, ne elimina un'altra
- **THEN** l'avviso mostra l'ultima eliminazione e la precedente diventa definitiva

#### Scenario: Annullamento persistente
- **WHEN** l'utente annulla un'eliminazione e poi ricarica l'app durante la stessa sessione
- **THEN** la serie ripristinata è presente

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
