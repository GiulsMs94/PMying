# Collegare Jira, ClickUp e Confluence

Tempo di lettura: 5 minuti. Serve un computer, un account Google e gli account degli strumenti che usi. Non si paga nulla.

**La logica.** La pagina da sola non può leggere Jira o ClickUp senza mostrare le tue chiavi a chi la apre. Per questo le chiavi stanno in un piccolo programma privato nel tuo account Google (Google Apps Script). È lui che ogni 15 minuti legge i dati, salva il backup e aggiorna Confluence.

## 1. Prepara le chiavi
Una chiave è una password che dai a un programma. Non scriverla mai nei file e non incollarla in chat.

- **Jira e Confluence** usano la stessa chiave: creala su https://id.atlassian.com/manage-profile/security/api-tokens . Scade entro un anno al massimo: quando succede, il cruscotto te lo dice e ne crei un'altra.
- **ClickUp**: avatar in alto a destra, Settings, Apps, API Token, Generate. Inizia con `pk_`.
- **Confluence**: crea una pagina **vuota**. Il numero della pagina è nel suo indirizzo, dopo `/pages/`.

## 2. Crea il programma su Google
1. Apri https://script.google.com e crea un nuovo progetto.
2. Cancella il contenuto di `Code.gs` e incolla quello del file `connected/Code.gs`.
3. Con il tasto +, scegli HTML e chiama il file `index` (senza `.html`). Cancella il contenuto e incolla tutto `index.html`.
4. In Impostazioni progetto attiva la visualizzazione del file `appsscript.json`. Torna all'editor e sostituiscine il contenuto con `connected/appsscript.json`.
5. Salva.

## 3. Inserisci le chiavi
In Impostazioni progetto, sezione Proprietà script, aggiungi solo quelle che ti servono:

| Nome | Valore |
|---|---|
| `JIRA_SITE` | `https://tuonome.atlassian.net` (serve anche per Confluence) |
| `JIRA_EMAIL` | l'email del tuo account Atlassian |
| `JIRA_TOKEN` | la chiave Atlassian |
| `CLICKUP_TOKEN` | la chiave ClickUp |
| `CONFLUENCE_PAGE` | il numero della pagina vuota |

## 4. Avvia
1. Nell'editor scegli la funzione `setup` e premi Esegui.
2. Google chiede il permesso e può avvisare che l'app non è verificata. È normale: l'hai creata tu e Google non l'ha controllata. Il permesso su Drive riguarda tutto il Drive, ma il codice usa solo la cartella `Project dashboard`.
3. Premi Esegui il deployment, Nuovo deployment, tipo Applicazione web, accesso **Solo io**. Apri l'indirizzo che ti dà.

## 5. Collega i progetti
Apri un progetto nel cruscotto. In "Data source" scegli:
- **Jira** e la sigla del progetto, per esempio `WEB` se le attività si chiamano WEB-12.
- **ClickUp** e il numero della lista, che trovi nell'indirizzo della lista dopo `/li/`.

Per portare qui i dati che hai già: scarica il backup dalla versione normale e caricalo da questa, nella pagina Backups.

## Come vengono calcolati i numeri
- **Ore usate**: somma del tempo registrato sulle attività.
- **Avanzamento**: ore stimate delle attività finite, diviso tutte le ore stimate. Senza stime, conta il numero di attività.
- **Budget**: la prima volta è la somma delle stime. Poi lo decidi tu e non viene più cambiato.
- **Gantt**: usa inizio e scadenza delle attività. Le trovi sotto "Linked tasks" di ogni progetto. Quelle senza scadenza contano nelle ore ma non si vedono.

## Backup
Prima di ogni cambiamento la versione precedente finisce in Drive, in `Project dashboard/Backup`. Restano le ultime 200. Su Drive finiscono anche diario, descrizione, scope e motivi delle scelte: usa dati reali dei clienti solo se la tua azienda lo consente. Se i dati non cambiano, non si crea nessun file.

## Aggiornare a una nuova versione
Scarica un backup, sostituisci `index` e `Code.gs`, salva, poi Gestisci deployment, matita, Nuova versione. L'indirizzo e i dati restano gli stessi.
