# Spec Delta

## MODIFIED Requirements

### Requirement: Solo online
Il sistema SHALL continuare a funzionare solo con connessione di rete anche quando è installato: l'installazione non introduce cache dei file dell'app o una modalità di allenamento offline. I nuovi rilasci sono visibili alla successiva apertura senza passaggi aggiuntivi. Per recuperare un invio interrotto, il sistema SHALL conservare temporaneamente sul dispositivo i soli dati necessari a ritentare le serie in attesa di conferma.

#### Scenario: Nuovo rilascio
- **WHEN** viene pubblicata una nuova versione dell'app e l'utente riapre l'app installata con la rete attiva
- **THEN** vede subito la nuova versione, senza dover reinstallare o svuotare la cache

#### Scenario: Conferma del salvataggio
- **WHEN** il cloud conferma che la serie è stata registrata, anche dopo un nuovo tentativo
- **THEN** l'app rimuove il relativo invio temporaneo dal dispositivo

#### Scenario: Account differente
- **WHEN** un altro account accede dallo stesso browser mentre c'è un invio in sospeso
- **THEN** l'app non mostra né invia la serie dell'account precedente e ne riserva il recupero al proprietario

#### Scenario: Memoria del browser indisponibile
- **WHEN** l'app non può conservare l'invio sul dispositivo
- **THEN** tenta comunque il salvataggio online e avvisa l'utente di mantenere aperta l'app fino alla conferma del cloud

#### Scenario: App riaperta senza connessione
- **WHEN** l'utente riapre l'app senza rete con una serie da sincronizzare
- **THEN** la serie resta in attesa per la prossima apertura online e non è possibile iniziare un allenamento offline
