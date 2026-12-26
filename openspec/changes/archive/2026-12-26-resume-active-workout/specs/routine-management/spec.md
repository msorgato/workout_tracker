# Spec Delta

## MODIFIED Requirements

### Requirement: Avvio di una sessione da routine

Il sistema SHALL permettere di avviare una nuova sessione di allenamento a partire da una routine esistente solo dopo aver verificato che non ci siano sessioni aperte, precompilando esercizi e target.

#### Scenario: Avvio sessione da routine

- **WHEN** non ci sono sessioni aperte e l'utente sceglie di avviare una sessione a partire da una routine
- **THEN** il sistema crea una nuova sessione con `routineId` e `routineName` valorizzati e l'elenco esercizi precompilato con i target della routine (serie/reps/recupero), pronti per essere loggati

#### Scenario: Avvio con una sessione in corso
- **WHEN** l'utente ha un allenamento libero o da routine in corso e vuole avviare la stessa routine o una diversa
- **THEN** l'app lo invita a riprendere e terminare l'allenamento attivo e non crea una nuova sessione né sostituisce i progressi

#### Scenario: Avvio dopo la conclusione
- **WHEN** l'utente termina l'ultima sessione aperta e sceglie di avviarne una da routine
- **THEN** viene creata una nuova sessione con i target della routine e nessuna serie già registrata
