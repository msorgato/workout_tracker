# Proposal

## Why

Chi riapre l’app durante un allenamento può ritrovarsi davanti a una sessione vuota e reinserire serie già svolte. L’app invia già ogni serie a Firestore, ma può mostrare lo stato vuoto durante una ricerca fallita o incompleta e perdere un invio se si chiude prima della conferma.

## What Changes

- Mantenere Routine come pagina iniziale. Mostrare «Riprendi» con nome, ora di inizio e numero di serie dell’allenamento aperto. Riprendere lo stesso documento anche dalla scheda Sessione.
- Distinguere ricerca in corso, errore con «Riprova» e assenza accertata di sessioni. Permettere un nuovo avvio, libero o da routine, solo dopo aver terminato la sessione precedente.
- Inviare ogni serie al momento della conferma dell’utente. Conservare temporaneamente sul dispositivo l’invio in attesa, mostrarne lo stato e ritentarlo alla riapertura online con lo stesso account, senza duplicati.
- Proteggere le serie da sovrascritture e impedire la conclusione finché restano modifiche da salvare. Conservare le sessioni già aperte prima dell’aggiornamento.
- Mantenere l’uso online. Restano esclusi l’allenamento offline, il recupero dei campi mai inviati e il ripristino del countdown dopo la chiusura completa dell’app.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `workout-session` copre persistenza, recupero, avvio libero e conclusione sicura.
- `routine-management` condiziona l’avvio da routine alla verifica della sessione aperta.
- `app-navigation` aggiunge «Riprendi» in Routine e gli stati della ricerca.
- `app-installation` precisa l’eccezione al vincolo sui dati locali per i soli invii da confermare.

## Impact

Interessa il provider di sessione, le API Firestore, le viste Routine e Sessione e i relativi test Vitest ed emulatore. Gli esercizi e le serie restano annidati nel documento sessione. Servono un riferimento alla sessione corrente per utente, metadati per riconoscere i tentativi ripetuti e memoria temporanea del browser. Restano invariati storico, formule XP, regole di accesso per utente e servizi Firebase utilizzati.
