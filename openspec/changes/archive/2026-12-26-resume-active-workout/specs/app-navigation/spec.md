# Spec Delta

## ADDED Requirements

### Requirement: Ripresa dalla pagina Routine

Il sistema SHALL mantenere Routine come pagina iniziale e, quando trova una sessione attiva, mostrare in evidenza «Riprendi» con nome della routine o «Sessione libera», data e ora di inizio, numero di serie e l'indicazione di terminare l'allenamento prima di avviarne un altro.

#### Scenario: Riapertura dalla pagina iniziale
- **WHEN** l'utente riapre l'app con la routine Gambe in corso e tre serie salvate
- **THEN** vede in Routine il riquadro di Gambe con inizio, tre serie e «Riprendi», senza essere spostato automaticamente in Sessione

#### Scenario: Accessi equivalenti
- **WHEN** l'utente tocca «Riprendi» oppure la voce Sessione della barra di navigazione
- **THEN** apre lo stesso allenamento in corso e può proseguire dalla serie successiva

#### Scenario: Ricerca conclusa senza allenamenti
- **WHEN** la ricerca conferma che non esistono sessioni aperte
- **THEN** Routine non mostra «Riprendi», Sessione mostra lo stato vuoto e le azioni di avvio sono disponibili

### Requirement: Verifica della sessione prima dell'avvio

Il sistema SHALL distinguere in Routine e Sessione la ricerca in corso e il suo eventuale fallimento dall'assenza di una sessione. Finché l'esito è incerto il sistema SHALL impedire tutti gli avvii di allenamenti lasciando accessibili le altre sezioni.

#### Scenario: Lettura lenta
- **WHEN** l'utente apre Routine o Sessione mentre la verifica è in corso
- **THEN** vede un'indicazione di caricamento senza «Nessuna sessione attiva» né possibilità di creare un allenamento

#### Scenario: Lettura fallita e nuovo tentativo
- **WHEN** la verifica fallisce e l'utente tocca «Riprova» dopo il ripristino della connessione
- **THEN** l'app sostituisce il messaggio di errore con lo stato di ricerca e rende accessibile l'eventuale sessione trovata senza crearne un'altra
