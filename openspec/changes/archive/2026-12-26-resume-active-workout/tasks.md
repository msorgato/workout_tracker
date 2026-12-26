# Tasks

## 1. Individuazione della sessione e controllo degli avvii

- [x] 1.1 In `sessionsApi.ts` leggere dal server il riferimento per UID e recuperare le sessioni pregresse con il solo filtro su `endedAt`. Riparare riferimenti obsoleti in transazione, liberandoli se non restano aperte. Aggiungere `tests/activeSession.integration.test.ts` a `test:rules` e verificare assenza, una o più aperte, parità di data, riferimenti non validi e storico escluso.
- [x] 1.2 Unificare gli avvii libero e da routine con riferimento e creazione atomici, omettendo valori opzionali assenti. Verificare sull'emulatore due avvii concorrenti, una routine senza peso e l'isolamento tra UID anche sul riferimento.
- [x] 1.3 Rendere atomici termine e rilascio del riferimento, verificando identità, stato e revisione. Simulare una risposta persa, una versione superata e la presenza di una vecchia sessione ancora aperta in `npm run test:rules`.

## 2. Invio delle serie e recupero dei tentativi

- [x] 2.1 Definire in `src/features/session/` i dati di un invio e l'archivio temporaneo per progetto, UID e sessione. Aggiungere i test a `test:unit` e verificare scrittura prima dell'attesa di rete, ordine, isolamento, rimozione selettiva, dati corrotti e memoria indisponibile.
- [x] 2.2 Aggiungere a `sessionsApi.ts` la transazione di registrazione con ID applicati e revisione, compatibile con documenti precedenti. Verificare nell'emulatore due tentativi dello stesso invio, due serie uguali distinte, esercizi ripetuti, conferma persa e sessione conclusa.
- [x] 2.3 Proteggere le altre scritture degli esercizi dalle copie obsolete e le note da scritture dopo il termine. Verificare sull'emulatore aggiunta, recupero modificato, correzione, eliminazione, annullamento, invio tardivo e modifica concorrente senza perdita delle serie confermate.
- [x] 2.4 In `useActiveSession` coordinare invii ordinati, vista provvisoria, conferma e tentativi alla riapertura, al ritorno della rete e su richiesta. Con Vitest simulare riavvio, esecuzione ripetuta, errore e ripresa, controllando valori, orario, ordine e conteggi senza duplicati.
- [x] 2.5 Documentare nel README la differenza tra serie salvata e in attesa, limiti dello stesso browser e indisponibilità dello spazio locale. Verificare che gli esempi distinguano ripresa su altro dispositivo e recupero locale senza promettere uso offline.

## 3. Ripresa e conclusione nell'interfaccia

- [x] 3.1 Esporre tramite `SessionContext` gli stati di ricerca, errore, assenza e presenza, proteggendo le azioni durante avvio e termine. Testare con risposte ritardate, doppio tocco, logout e cambio di UID che nessuna risposta superata sostituisca la sessione corrente.
- [x] 3.2 Aggiornare `RoutinesPage`, `RoutineList` e `ActiveSessionPage` con «Riprendi», dati sintetici, caricamento, errore e «Riprova». Verificare a 320 px e su desktop che gli avvii siano disponibili solo dopo esito negativo e che riquadro e tab aprano la stessa sessione.
- [x] 3.3 Mostrare lo stato degli invii, gli errori recuperabili e l'avviso per memoria indisponibile. Verificare che una serie destinata a un allenamento già chiuso resti consultabile senza modificare lo storico e che la rimozione locale richieda conferma.
- [x] 3.4 Collegare conteggi, XP e recupero agli eventi corretti e disabilitare «Termina» con spiegazione finché rimangono modifiche. Simulare un invio lento e un termine fallito, verificando assenza di effetti ripetuti, annullamento entro cinque secondi e riepilogo solo dopo conferma.

## 4. Verifica integrata

- [x] 4.1 Con gli emulatori, ripetere da browser e app installata la chiusura prima e dopo la risposta, sia da routine sia in sessione libera. Controllare in Firestore lo stesso ID, una sola copia per serie, progressione alla serie successiva, note, termine e un solo elemento nello storico.
- [x] 4.2 Provare due schede, lettura interrotta e successivo ripristino, accesso da un secondo dispositivo e più sessioni pregresse. Verificare che nessun avvio nasconda progressi e che il recupero dei soli invii locali richieda il dispositivo originale.
- [x] 4.3 Eseguire `npm run test:unit`, `npm run test:rules`, `npm run lint` e `npm run build`. Confermare che i nuovi file siano eseguiti dagli script e che le suite esistenti restino verdi.
