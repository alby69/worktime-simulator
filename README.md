# Simulatore Interattivo "Gestione Presenze e Orario" – IPEM Spa e Controllate

Benvenuto nel repository ufficiale del **Simulatore Interattivo "Gestione Presenze e Orario"** per i dipendenti di **IPEM S.p.A.** e **Coper oil S.r.l.** (con distinzione per le parti non applicabili).

Questo simulatore ha l'obiettivo di guidare il dipendente nella comprensione pratica delle regole di accesso, uscita, flessibilità, recuperi, permessi e buoni pasto, eliminando l'incertezza interpretativa e riducendo gli adempimenti amministrativi a carico dell'Ufficio del Personale.

---

## Indice
1. [Scopo e Destinatari](#1-scopo-e-destinatari)
2. [Glossario e Definizioni](#2-glossario-e-definizioni)
3. [Requisiti Funzionali (RF)](#3-requisiti-funzionali-rf)
4. [Logica di Simulazione e Regole di Business](#4-logica-di-simulazione-e-regole-di-business)
5. [Requisiti Non Funzionali (RNF)](#5-requisiti-non-funzionali-rnf)
6. [Architettura del Sistema](#6-architettura-del-sistema)
7. [Tecnologie Consigliate](#7-tecnologie-consigliate)
8. [Vincoli e Limitazioni Note](#8-vincoli-e-limitazioni-note)
9. [Allegati Richiesti per l'Implementazione](#9-allegati-richiesti-per-limplementazione)

---

## 1. Scopo e Destinatari

Il simulatore interattivo è progettato come uno strumento di self-service per supportare:
*   **Dipendenti (operai, impiegati, quadri, dirigenti):** per comprendere le fasce di flessibilità, simulare timbrature reali o ipotetiche, pianificare i recuperi dei ritardi o permessi e verificare la maturazione del buono pasto.
*   **Responsabili di funzione / Direzione:** per agevolare il controllo dei recuperi e delle richieste di straordinario o assenza.
*   **Ufficio del Personale:** per ridurre il carico di domande ripetitive e chiarimenti sull'applicazione della Sezione 5 della Procedura di Gestione del Personale.

---

## 2. Glossario e Definizioni

| Termine | Definizione nel simulatore |
| :--- | :--- |
| **Badge** | Credenziale magnetica personale per timbratura ingresso/uscita. |
| **Flessibilità Oraria** | Fascia temporale entro cui è consentito l'inizio/fine prestazione lavorativa ordinaria. |
| **Ritardo** | Entrata in servizio oltre il margine di flessibilità consentita per il proprio profilo. |
| **Permesso con recupero** | Assenza autorizzata dal superiore gerarchico, che deve essere recuperata entro il mese in corso. |
| **Straordinario** | Lavoro prestato oltre l'orario normale di lavoro, preventivamente autorizzato. |
| **LUL** | Libro Unico del Lavoro. |
| **CCNL** | Contratto Collettivo Nazionale di Lavoro di riferimento. |
| **Smart Working** | Modalità di lavoro fuori sede senza obbligo di timbratura (esclusione automatica buono pasto). |

---

## 3. Requisiti Funzionali (RF)

### 3.1 Profilazione Dipendente
*   **RF-001:** Selezione del profilo di appartenenza:
    *   *IPEM 1* – Stabilimento e Amministrazione Vendite
    *   *Ufficio Commerciale e Logistica*
    *   *IPEM 2* – Uffici Direzione
    *   *Dirigente* (escluso da timbratura e da alcune regole di flessibilità)
*   **RF-002:** Distinzione automatica della stagionalità:
    *   *Periodo Inverno:* 1° ottobre → 31 maggio
    *   *Periodo Estate:* 1° giugno → 30 settembre
*   **RF-003:** Richiesta del tipo di contratto (Full-time / Part-time). In caso di Part-time, il sistema carica l'orario individualmente concordato.

### 3.2 Simulazione Timbratura e Orario di Lavoro
*   **RF-101:** Inserimento manuale degli orari di:
    *   Ingresso mattutino
    *   Inizio/fine pausa pranzo
    *   Uscita serale
    *   Eventuali allontanamenti brevi durante la giornata
*   **RF-102:** Calcolo in tempo reale della conformità dell'orario inserito rispetto alla flessibilità consentita dal profilo.
*   **RF-103:** **Alert d'Ingresso Anticipato (Alert Rosso):** Se l'ingresso avviene prima dell'orario base (es. prima delle 8:00 per Uffici Commerciale/Logistica/Direzione), mostra l'avviso: *"Ingresso non conteggiato come ordinario né ai fini del recupero di ritardi/permessi, salvo esplicito permesso del superiore gerarchico"*.
*   **RF-104:** Classificazione automatica dell'evento fuori flessibilità come:
    *   *Ritardo* (ingresso oltre il margine)
    *   *Uscita anticipata non autorizzata* (se oltre i 30 min di flessibilità/uscita anticipata)
*   **RF-105:** Calcolo automatico del saldo ore giornaliero (differenza tra ore effettivamente simulate e ore teoriche del profilo).

### 3.3 Flessibilità e Recuperi
*   **RF-201:** Mostra le fasce flessibili specifiche del profilo:
    *   Fascia flessibile ingresso/uscita (es. ±30 min)
    *   Fascia flessibile pausa pranzo (con recupero in giornata)
*   **RF-202:** Proposta automatica di recupero in giornata (es. entrata 8:30 → uscita 17:30 anziché 17:00) con ricalcolo immediato del bilancio ore.
*   **RF-203:** Pianificazione flessibile dei recuperi in caso di ritardo:
    *   Nella stessa giornata (frazioni di 15 minuti)
    *   Nei giorni successivi dello stesso mese di riferimento
*   **RF-204:** Simulazione della risoluzione del debito orario residuo a fine mese tramite:
    *   Detrazione dalle ferie residue
    *   Detrazione dalla busta paga
    *   Evidenziazione del modulo autorizzativo da compilare (**Allegato 4**).
*   **RF-205:** **Warning Ritardi Cumulativi:** Tracciamento dei ritardi mensili e generazione di un warning (giallo/rosso) se si superano:
    *   3 ritardi nel mese, oppure
    *   2 ore totali di ritardo nel mese
    *(Riferimento: comunicazione tempestiva al Datore di Lavoro e possibili provvedimenti disciplinari)*.

### 3.4 Permessi con Recupero
*   **RF-301:** Simulazione della richiesta di permesso con recupero indicando data, fascia oraria e motivo (uscita anticipata, allontanamento breve, rientro posticipato).
*   **RF-302:** Verifica del limite giornaliero: la durata del permesso non deve eccedere le **3 ore lavorative giornaliere**.
*   **RF-303:** **Blocco di Sicurezza:** Se il permesso simulato supera le 3 ore, il sistema blocca la simulazione e propone l'utilizzo delle ferie/permessi orari per l'intera giornata.
*   **RF-304:** Calcolo delle ore da recuperare ed esposizione di un calendario di recupero entro il mese di riferimento, con frazioni minime di 15 minuti.
*   **RF-305:** Simulazione dell'impatto a fine mese in caso di mancato recupero (detrazione ferie o busta paga).

### 3.5 Straordinario
*   **RF-401:** Inserimento richiesta di straordinario (data, fascia oraria, motivazione) filtrata per profilo:
    *   Abilitato per *Impiegati* e *Operai*.
    *   Disabilitato per *Quadri* (esclusi dalla retribuzione straordinaria per contratto).
*   **RF-402:** Calcolo della retribuzione straordinaria al netto delle ore di recupero ancora da effettuare nel mese.
*   **RF-403:** Stato visivo della richiesta contrassegnato come *"In attesa di autorizzazione del superiore gerarchico"*.

### 3.6 Buoni Pasto
*   **RF-501:** Verifica e calcolo automatico della spettanza del buono pasto:
    *   Minimo **4 ore lavorate** per i giorni feriali.
    *   Minimo **6 ore lavorate** per i giorni festivi.
*   **RF-502:** Esclusione automatica del buono pasto in caso di:
    *   Giornate di assenza (malattia, ferie, permessi giornalieri)
    *   Giornate in Smart Working
    *   Giornate in trasferta/rappresentanza con rimborso spese vitto (nota spesa)
*   **RF-503:** Indicatore visuale mensile: *"Buoni pasto maturati / Buoni pasto spettanti"*.

### 3.7 Assenze
*   **RF-601:** *Malattia:* Inserimento dell'orario di comunicazione. Se comunicata oltre le ore **09:30**, viene generato un alert di non conformità rispetto alle linee guida aziendali.
*   **RF-602:** *Ferie:* Richiesta con verifica del preavviso minimo di almeno **3 giorni** (salvo eccezioni d'emergenza) e controllo in tempo reale del saldo ferie residuo.
*   **RF-603:** *Permessi Legge 104/92:* Richiesta con preavviso minimo di almeno **3 giorni lavorativi**, con alert che ricorda la facoltà del Datore di Lavoro di differire la fruizione per improrogabili esigenze organizzative.
*   **RF-604:** Aggiornamento dinamico del calendario presenze e ricalcolo immediato del contatore dei buoni pasto.

### 3.8 Riepilogo e Report
*   **RF-701:** Dashboard mensile interattiva con KPI:
    *   Ore lavorate teoriche vs effettive
    *   Saldo ore complessivo (credito/debito)
    *   Ritardi cumulati (con indicatori di soglia)
    *   Stato permessi con recupero (richiesti, recuperati, residui)
    *   Ferie residue aggiornate
    *   Buoni pasto maturati nel mese
*   **RF-702:** Esportazione del riepilogo della simulazione in formato **PDF/CSV** per la condivisione con il superiore o con l'Ufficio del Personale.
*   **RF-703:** Storico delle simulazioni salvate per consultazioni future.

---

## 4. Logica di Simulazione e Regole di Business

Il simulatore applica rigorosamente le seguenti logiche decisionali derivate dalla Procedura di Gestione del Personale.

### 4.1 Matrice Orari e Flessibilità

| Profilo | Stagione | Orario Base | Pausa Pranzo | Flessibilità Ingresso | Flessibilità Uscita | Flessibilità Pausa |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **IPEM 1 – Stab./Amm. Vendite** | Inverno | Giornaliero: 07:30-16:30<br>1° Turno: 06:00-14:00<br>2° Turno: 14:00-22:00 | 12:30-13:30 (Giorn.) | Nessuna | Nessuna | Nessuna |
| **IPEM 1 – Stab./Amm. Vendite** | Estate | Giornaliero: 07:15-14:30<br>1° Turno: 06:00-12:33<br>2° Turno: 14:30-21:03 | 12:30-13:12 (Giorn.) | Nessuna | Nessuna | Nessuna |
| **Uff. Commerciale/Logistica** | Inverno | Entrata: 08:00<br>Uscita: 17:00 | 1h (12:30-13:30) | +30 min (max 08:30, non prima 08:00) | Recupero in giornata | +30 min (max 14:00) |
| **Uff. Commerciale/Logistica** | Estate | Entrata: 08:00<br>Uscita: 15:33 | 1h (12:30-13:30) | +30 min (max 08:30, non prima 08:00) | Recupero in giornata | +30 min (max 14:00) |
| **IPEM 2 – Uffici Direzione** | Tutto l'anno | Entrata: 08:30<br>Uscita Lun-Gio: 17:18<br>Uscita Ven: 14:03 | 0,45h (12:30-13:15) | ±30 min (08:00-09:00) | Recupero in giornata | +30 min (max 13:45);<br>Venerdì: nessuna pausa |

*Note implementative:*
*   L'orario part-time sovrascrive la tabella sopra con le ore concordate individualmente.
*   Per gli **Uffici Direzione**, il venerdì l'orario è continuato e non prevede pausa pranzo.

### 4.2 Regola di Calcolo Ritardi e Recupero
```text
IF (ingresso_effettivo > ingresso_base + flessibilità_massima) THEN
    stato = "RITARDO"
    debito_minuti = differenza(ingresso_effettivo, ingresso_base + flessibilità)

    IF (uscita_effettiva >= uscita_base + debito_minuti) THEN
        stato_recupero = "RECUPERATO_IN_GIORNATA"
    ELSE IF (esistono_ore_recupero_mese >= debito_minuti) THEN
        stato_recupero = "RECUPERATO_NEL_MESE"
    ELSE
        stato_recupero = "DEBITO_RESIDUO"
        azione = "DETRAZIONE_FERIE" OR "DETRAZIONE_BUSTA_PAGA"
    END IF
END IF
```

### 4.3 Regola Permessi con Recupero
```text
IF (durata_permesso_minuti > 180) THEN
    ERRORE: "Superate 3 ore. Utilizzare ferie per l'intera giornata."
ELSE
    stato = "PERMESSO_CON_RECUPERO_AUTORIZZATO"
    recupero_da_effettuare = durata_permesso_minuti
    scadenza = ultimo_giorno_lavorativo_mese_corrente
END IF
```

### 4.4 Regola Buoni Pasto
```text
IF (assenze_giornaliere > 0 OR smart_working == TRUE OR trasferta_con_rimborso_vitto == TRUE) THEN
    buoni_pasto = 0
ELSE IF (tipo_giorno == "feriale" AND ore_lavorate >= 4) THEN
    buoni_pasto = 1
ELSE IF (tipo_giorno == "festivo" AND ore_lavorate >= 6) THEN
    buoni_pasto = 1
ELSE
    buoni_pasto = 0
END IF
```

### 4.5 Regola Straordinario
```text
IF (profilo IN ["impiegato", "operaio"] AND autorizzazione_superiore == TRUE) THEN
    ore_straordinario = ore_effettive - ore_normali
    ore_straordinario_netto = ore_straordinario - ore_recupero_autorizzate_mese
    retribuibile = ore_straordinario_netto
ELSE IF (profilo == "quadro") THEN
    retribuibile = 0  // Quadro escluso dalle maggiorazioni straordinarie
END IF
```

---

## 5. Requisiti Non Funzionali (RNF)

| ID | Requisito | Descrizione |
| :--- | :--- | :--- |
| **RNF-001** | **Usabilità** | Interfaccia responsive (ottimizzata sia per desktop che per mobile/smartphone in fabbrica). Tempo di apprendimento stimato < 5 minuti. |
| **RNF-002** | **Prestazioni** | Calcolo dei saldi orari e degli alert in meno di 1 secondo per singola interazione. |
| **RNF-003** | **Affidabilità** | Disponibilità del servizio garantita al 99,5% nella fascia oraria lavorativa critica (07:00 – 22:00). |
| **RNF-004** | **Sicurezza** | Autenticazione Single Sign-On (SSO/SAML2) integrata con Active Directory aziendale. Cifratura TLS 1.3 in transito e AES-256 a riposo. Piena conformità GDPR e D.Lgs. 196/03. |
| **RNF-005** | **Manutenibilità**| Architettura del codice modulare e disaccoppiata (motore regole separato) per facilitare futuri aggiornamenti delle fasce stagionali o modifiche del CCNL. |
| **RNF-006** | **Multilingua** | Lingua principale: Italiano (obbligatorio). Predisposizione per la localizzazione in lingua Inglese. |
| **RNF-007** | **Audit Trail** | Tracciatura e log di ogni simulazione eseguita (metadati: utente, timestamp, scenario) per finalità di monitoraggio ed evoluzione del sistema. |

---

## 6. Architettura del Sistema

Il sistema adotta un'architettura a tre livelli (3-Tier Architecture) per garantire scalabilità, manutenibilità e sicurezza.

```text
┌─────────────────┐
│   Client Web    │  ← React / Vue.js (Browser / Mobile)
│   / Mobile App  │
└────────┬────────┘
         │ HTTPS / REST / GraphQL
┌────────▼────────┐
│   API Gateway   │  ← Autenticazione, Rate limiting (Auth SSO)
└────────┬────────┘
         │
┌────────▼────────┐
│  Business Logic │  ← Motore Regole Presenze (Node.js / Python)
│   Engine        │    · Calcolo orari e straordinari
│                 │    · Gestione flessibilità e recuperi
│                 │    · Gestione buoni pasto e assenze
└────────┬────────┘
         │
┌────────▼────────┐
│   Database      │  ← PostgreSQL (dati master + storico)
│                 │    Redis (cache sessioni / calcoli real-time)
└─────────────────┘
```

### 6.1 Moduli Core del Back-end
1.  **Modulo Profilazione:** Gestisce le anagrafiche dei dipendenti, l'assegnazione dei profili orari, la stagionalità, la gestione dei contratti part-time e le eccezioni aziendali (es. Coper oil).
2.  **Modulo Timbratura Virtuale:** Riceve e valida in tempo reale i flussi di timbratura (ingresso, pausa, uscita) segnalando violazioni alle soglie e fornendo feedback immediato.
3.  **Modulo Regole di Business (Engine):** Il motore di calcolo vero e proprio che elabora la flessibilità, i ritardi, i recuperi e lo straordinario.
4.  **Modulo Permessi & Assenze:** Workflow per la simulazione e pianificazione di ferie, Legge 104, malattia e permessi orari con recupero.
5.  **Modulo Buoni Pasto:** Calcola la spettanza del buono pasto in base alle presenze e alle esclusioni operative.
6.  **Modulo Reportistica & Export:** Genera ed esporta i report riepilogativi in formato PDF e CSV, e popola la dashboard utente.

---

## 7. Tecnologie Consigliate

### 7.1 Frontend Stack
*   **Framework:** React 18+ con TypeScript (per garantire una forte tipizzazione della complessa logica temporale ed evitare bug sui calcoli delle ore).
*   **CSS Engine:** Tailwind CSS per creare una UI moderna, responsive e facilmente personalizzabile con i colori istituzionali IPEM.
*   **Date Management:** `date-fns` o `Luxon` per gestire fusi orari, calcolare le differenze in minuti e gestire gli intervalli di orario in modo robusto.
*   **Charts:** `Recharts` per i grafici interattivi e leggeri della dashboard mensile.

### 7.2 Backend Stack
*   **API Framework:** Node.js (con NestJS per una struttura enterprise modulare) oppure Python (con FastAPI per elevate prestazioni e facilità di calcoli matematici).
*   **Database:** PostgreSQL 15+ per la memorizzazione strutturata delle timbrature, profili e storico, grazie all'eccellente supporto per i dati temporali e JSON.
*   **Cache & Real-time:** Redis per memorizzare le sessioni utente attive, i calcoli temporanei in tempo reale e gestire il rate limiting.
*   **Task Queue:** BullMQ (per Node.js) o Celery (per Python) per la generazione asincrona dei PDF e l'invio di eventuali notifiche email di riepilogo.

### 7.3 Motore delle Regole (Engine Options)
*   **Opzione Custom (Consigliata):** Implementazione ad oggetti in TypeScript/Python utilizzando il pattern *Strategy* per isolare le regole dei singoli profili orari.
*   **Opzione Enterprise:** Integrazione con un motore a regole esterne come Drools (Java) o Camunda DMN qualora si preveda di scalare la soluzione verso un BPM aziendale centralizzato.

### 7.4 DevOps, Infrastructure & Security
*   **Containerizzazione:** Docker + Docker Compose per l'ambiente di sviluppo locale; Kubernetes per l'orchestrazione in ambiente di produzione.
*   **CI/CD:** GitHub Actions o GitLab CI per l'automazione dei test e del deployment.
*   **Hosting:**
    *   *Cloud:* AWS (ECS/Fargate per i servizi containerizzati, RDS per PostgreSQL, ElastiCache per Redis) oppure Microsoft Azure.
    *   *On-Premise:* Installazione su server virtuali (VM) interni dell'azienda tramite Docker, qualora vigano severi vincoli di sovranità del dato.
*   **Sicurezza:** Integrazione con Active Directory aziendale tramite protocollo SAML 2.0 / OAuth 2.0 (SSO).

---

## 8. Vincoli e Limitazioni Note

1.  **Coper oil S.r.l.:** La procedura aziendale specifica che per i dipendenti Coper oil **non si applicano** i paragrafi 5.2.1 (orario/flessibilità/ritardi) e 5.2.2 (permessi con recupero). Il simulatore deve integrare un flag o una profilazione specifica dell'azienda di appartenenza per disattivare completamente queste logiche per i dipendenti Coper oil.
2.  **Dirigenti:** I dirigenti sono esclusi dall'obbligo di timbratura e non maturano ore di straordinario. Il simulatore deve visualizzare un'interfaccia semplificata o in modalità prevalentemente informativa per questa categoria.
3.  **Smart Working:** Per le giornate in Smart Working non è richiesta la timbratura classica, ma il dipendente deve poter registrare la giornata come tale nel simulatore. In questo caso, il sistema esclude in automatico la maturazione del buono pasto.
4.  **Valore della Simulazione:** È fondamentale inserire un disclaimer nell'interfaccia: *"Il simulatore ha uno scopo esclusivamente informativo e di orientamento. Non sostituisce i sistemi ufficiali di rilevazione delle presenze né la modulistica cartacea/autorizzativa ufficiale (es. Allegato 4)"*.

---

## 9. Allegati Richiesti per l'Implementazione

Per procedere con lo sviluppo esecutivo, l'Ufficio del Personale dovrà fornire al team di sviluppo:
*   [ ] **Anagrafica Master:** Elenco dei dipendenti, comprensivo di reparto, profilo orario assegnato e dettagli per gli orari part-time.
*   [ ] **Calendario Festività:** Calendario aziendale ufficiale con le chiusure collettive e le festività nazionali/locali (es. patrono).
*   [ ] **Saldi Iniziali:** Importo dei saldi ferie e permessi residui aggiornati alla data di avvio.
*   [ ] **Linee Guida CCNL:** Dettagli su eventuali deroghe o accordi integrativi aziendali di secondo livello.
*   [ ] **Brand Identity:** Logo aziendale IPEM, palette colori istituzionali e specifiche grafiche per l'interfaccia utente.
