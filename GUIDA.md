# Guida a PMying

Descrive la versione 0.10.0. L'app si apre in inglese: qui trovi i nomi inglesi, e il pulsante "Italiano" cambia la lingua.

## A cosa serve
PMying risponde a una domanda: **quale progetto ha bisogno di me oggi?** Legge ore, budget, scadenze e rischi, e mette i progetti in tre gruppi: "Act now", "Watch" e "On track".

**La logica.** Con un solo progetto basta la memoria. Con cinque o sei ci si accorge tardi di quello che sta scivolando. I numeri dicono dove guardare per primo.

## PMying e ClickUp
Non sono alternative.

| | ClickUp o Jira | PMying |
|---|---|---|
| Chi lo usa | Tutto il team, ogni giorno | Chi gestisce più progetti |
| Che cosa fa | Attività assegnate, commenti, notifiche | Urgenze, previsioni, change request, diario |
| I dati | Nascono qui | Li legge da lì, se colleghi gli account |

PMying legge da Jira e ClickUp e non li modifica. Il collegamento è facoltativo e si trova in `connected/SETUP.md`. È stato provato solo con servizi simulati, non ancora con account veri.

## Che cosa fa l'app, che cosa decide il PM
**L'app** calcola la previsione del lavoro, ordina i progetti, mostra l'effetto di ogni opzione e prepara la bozza per il cliente.

**Il PM** inserisce le stime, valuta il rischio, sceglie, parla con il cliente e guida il team. L'app non indica l'opzione "migliore" e non invia nulla al cliente.

**La logica.** I numeri non sanno perché un progetto è in ritardo né che cosa conviene fare. Per questo ogni change request ha il campo "Why I chose this", dove resta scritto il ragionamento.

## Aprire una commessa
Nella pagina iniziale tocca un punto qualsiasi della scheda di una commessa, oppure "Open project".

## Aggiungere una commessa
Nella pagina iniziale premi "Add project", in basso a destra (sul telefono si legge solo "Add"), compila i campi e conferma con "Add project" in fondo. Un messaggio dice che è stata aggiunta. Finché non confermi non viene salvato nulla, e con "Cancel" torni indietro.

## Da dove nasce la previsione
**Lavoro usato ÷ percentuale di lavoro fatto = totale previsto.** Con 15 giornate usate e il lavoro al 50%, a fine lavoro saranno 30. Se il budget è 25, sei il 20% oltre.

Vale se il resto del lavoro procede come quello già fatto. Per questo sotto il 10% la previsione è solo indicativa e non cambia l'urgenza.

**Ore o giornate.** Lo scegli per ogni commessa in "Write estimates in". Con le giornate, anche previsione, richieste, diario e report sono in giornate. L'app salva comunque le ore: una giornata ne vale 8, se non cambi il numero.

## Milestone, deliverable e Gantt
Una **milestone** è una data che conta, per esempio "Test build". I suoi **deliverable** sono le cose che devono essere pronte per quel giorno, per esempio il piano di collaudo. Si scrivono nella pagina del progetto, sotto "Milestones".

Nel **Gantt** ogni riga è una milestone:
- il **rombo** è la data: vuoto se deve arrivare, pieno se è raggiunta, rosso se è in ritardo;
- la **barra** è il lavoro che porta lì, e si riempie quando i deliverable sono pronti;
- la **linea verticale scura** è oggi.

**La logica.** Una data da sola dice quando, non che cosa. I deliverable rendono la milestone verificabile: se manca qualcosa, non è raggiunta. L'app te lo fa notare, ma la spunta la metti tu.

La barra conta i deliverable, non le ore: tre pronti su quattro non vuol dire che manchi un quarto del lavoro.

## Come gestire una richiesta fuori scope
1. **Scrivi il confine.** Nel progetto compila "Agreed scope": una breve descrizione, le feature comprese e quello che è escluso.
2. **Registra la richiesta** con "Evaluate a new request". Accanto ritrovi i due elenchi. Se è fuori scope lo decidi tu.
3. **Confronta fino a 3 opzioni.** Per ognuna scrivi la stima, in ore o in giornate di lavoro, il rischio e di quanti giorni si sposta la consegna.
4. **Indica chi paga.** Se paga il cliente crescono sia il lavoro sia il budget. Se lo assorbite voi cresce solo il lavoro, e il progetto si avvicina al rosso.
5. **Rispondi al cliente** partendo dalla bozza, che non mostra ore interne, margine di rischio e stato del budget.
6. **Registra la risposta e il motivo.** Se la richiesta è approvata il progetto si aggiorna. Se è rifiutata resta com'era.

"Absorbed so far" somma le ore non pagate. **La logica:** un piccolo sì gratuito non si nota, dieci possono consumare il margine.

## Il diario
Ogni progetto ha un diario, dal fatto più recente al più vecchio.

- **Scrivi tu:** note, decisioni, blocchi e accordi con il cliente.
- **Aggiunge l'app:** richieste ricevute, approvate o rifiutate con il motivo, scadenze spostate, milestone raggiunte, deliverable pronti, rischi aperti e chiusi, budget cambiato, cambi di stato.

Se correggi un errore lo stesso giorno, la voce automatica si aggiorna o sparisce. **La logica:** i numeri dicono come sta il progetto, il diario racconta come ci è arrivato.

## Privacy e NDA
Un diario serve se contiene i fatti veri. Un accordo di riservatezza (NDA) in genere limita a chi mostri le informazioni e dove le tieni. Prima di inserire dati di un cliente controlla che cosa prevede il tuo, o chiedi alla tua azienda se il posto in cui li salvi va bene.

| Informazione | Messaggio al cliente | Report e Confluence |
|---|---|---|
| Descrizione, scope, "Why I chose this" | Mai | Mai |
| Note del diario | Mai | Solo quelle con "Show in the report" |
| Voci automatiche del diario | Mai | Mai |
| Nome del progetto | Sì | Sì |
| Richieste | Quella a cui rispondi, con costi e date | Quelle in attesa, con la stima |
| Ore, scadenze, rischi e nota per il report | Solo la data di consegna | Sì |
| Deliverable | Mai | Solo quanti sono pronti, non i nomi |

**Dove restano i dati.** Nella versione normale restano nel tuo browser e non vengono inviati a nessuno. Nella versione collegata restano nel tuo Google Drive.

## Esempi e dati veri
L'app è una sola. Alla prima apertura mostra progetti inventati, e quello che scrivi resta nel browser che stai usando. Chi la apre da un altro dispositivo vede gli esempi, non i tuoi progetti.

Attenzione solo quando mostri il tuo schermo o fai uno screenshot. In quel caso apri l'app in una finestra privata: riparte dagli esempi.

## Backup e password
- **Automatici:** l'app conserva da sola le ultime 20 versioni nel browser. Nella versione collegata sono 200, su Drive. Non hanno password: li protegge l'accesso al tuo dispositivo o al tuo account Google.
- **Scaricati:** nella pagina "Backups" premi "Download backup". La password è facoltativa e ha almeno 8 caratteri.

Con la password il file è illeggibile per chi non la conosce. **La logica:** è come chiudere il quaderno in cassaforte prima di spostarlo. Usala quando il file contiene dati veri ed esce dal tuo dispositivo.

La password non viene salvata da nessuna parte. **Se la dimentichi, quel file non si apre più**, e nessuno può recuperarlo.

Scarica un backup prima di ogni aggiornamento e prima di cancellare i dati del browser.
