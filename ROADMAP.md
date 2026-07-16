# Roadmap di Implementazione – Simulatore "Gestione Presenze e Orario"

Questo documento descrive il piano strategico di sviluppo, diviso in fasi dettagliate, per la realizzazione del **Simulatore Interattivo "Gestione Presenze e Orario"** per **IPEM S.p.A.** e **Coper oil S.r.l.**

---

## Tabella delle Fasi e delle Tempistiche

| Fase | Titolo | Durata | Obiettivo Principale | Deliverable Chiave |
| :--- | :--- | :--- | :--- | :--- |
| **Fase 1** | Analisi & Progettazione | 3 settimane | Definire le specifiche, i wireframe UX e l'architettura tecnica. | Documento di analisi, mockup UI e schema DB. |
| **Fase 2** | Sviluppo Core & Motore Regole | 4 settimane | Implementare profilazione, timbratura virtuale e regole base. | API Motore Regole, Interfaccia Timbratura. |
| **Fase 3** | Sviluppo Moduli Logici & Alert | 3 settimane | Sviluppare workflow assenze, buoni pasto e alert ritardi. | Versione Alpha con logiche di business complete. |
| **Fase 4** | Dashboard, Report & Export | 2 settimane | Sviluppare la dashboard riepilogativa e l'esportazione PDF/CSV. | Versione Beta con dashboard ed export abilitati. |
| **Fase 5** | Test, Integrazione & Lancio | 2 settimane | Eseguire bug fixing, integrare SSO e lanciare in produzione. | Sistema pronto in ambiente di produzione (Go-Live). |

---

## Dettaglio delle Fasi di Sviluppo

### Fase 1: Analisi, Progettazione & Setup Iniziale
*   **Durata:** Settimana 1 - 3
*   **Attività:**
    *   **Incontro di Kick-off:** Allineamento con l'Ufficio del Personale e i referenti IT di IPEM e Coper oil.
    *   **Raccolta Requisiti Dettagliati:** Analisi minuziosa delle anagrafiche, dei calendari festività e dei contratti di lavoro (Full-time/Part-time).
    *   **UX/UI Design:** Creazione dei mockup interattivi ad alta fedeltà sia per desktop che per mobile (focalizzandosi sulla facilità d'uso per gli operai in stabilimento).
    *   **Architettura e Data Modeling:** Progettazione dello schema del database PostgreSQL e definizione delle interfacce delle API.
    *   **Setup dell'Ambiente di Sviluppo:** Inizializzazione dei repository di codice, configurazione delle pipeline CI/CD (GitHub Actions/GitLab CI) e dei container Docker.
*   **Deliverable:**
    *   Documento delle Specifiche Funzionali e Tecniche di Dettaglio (DTS finalizzato).
    *   Wireframe e Mockup grafici delle interfacce utente.
    *   Schema Entity-Relationship (ER) del database.

---

### Fase 2: Sviluppo Core, Profilazione & Motore Regole Base
*   **Durata:** Settimana 4 - 7
*   **Attività:**
    *   **Modulo Profilazione (RF-001, RF-002, RF-003):** Sviluppo della logica di gestione dei profili (IPEM 1, Uffici Commerciale/Logistica, IPEM 2, Dirigenti) con gestione automatica della stagionalità (Inverno/Estate) e supporto ai contratti Part-time.
    *   **Database Setup:** Implementazione e migrazione delle tabelle su PostgreSQL.
    *   **Modulo Timbratura Virtuale (RF-101, RF-102, RF-105):** Sviluppo delle API e dell'interfaccia utente per simulare l'inserimento degli orari di ingresso, pausa e uscita.
    *   **Motore delle Regole Base (RF-103, RF-104):** Implementazione degli algoritmi per calcolare in tempo reale la flessibilità, il saldo ore giornaliero e la generazione dell'Alert Rosso per gli ingressi anticipati non autorizzati.
*   **Deliverable:**
    *   Dashboard utente base con modulo di timbratura funzionante.
    *   API Backend per il calcolo della flessibilità e del saldo orario giornaliero.
    *   Ambiente di test locale (Dockerized) con dati fittizi.

---

### Fase 3: Moduli Logici (Assenze, Buoni Pasto, Straordinari) & Alerting
*   **Durata:** Settimana 8 - 10
*   **Attività:**
    *   **Gestione Recuperi e Ritardi (RF-201, RF-202, RF-203, RF-204, RF-205):** Integrazione della logica di pianificazione dei recuperi in giornata o nel mese. Sviluppo del sistema di Warning Ritardi Cumulativi (3 ritardi o 2 ore mensili).
    *   **Permessi con Recupero (RF-301 → RF-305):** Sviluppo della logica per la gestione del limite delle 3 ore giornaliere, blocco di sicurezza automatico, e pianificazione dei recuperi a frazioni di 15 minuti.
    *   **Modulo Straordinario (RF-401, RF-402, RF-403):** Integrazione del calcolo delle ore straordinarie nette (per impiegati e operai) e della gestione dello stato "In attesa di autorizzazione".
    *   **Modulo Buoni Pasto (RF-501, RF-502, RF-503):** Sviluppo del motore di calcolo automatico dei buoni pasto, escludendo Smart Working, trasferte e assenze.
    *   **Modulo Assenze (RF-601 → RF-604):** Sviluppo dei flussi per Malattia (con alert per comunicazioni post 09:30), Ferie (con controllo preavviso di 3 giorni e saldo residuo) e Permessi Legge 104 (preavviso 3 giorni feriali).
*   **Deliverable:**
    *   Release Alpha del simulatore.
    *   Motore di calcolo delle regole di business completamente implementato e testato.
    *   Prima sessione di test interni (Ufficio del Personale + 5 Beta Tester selezionati).

---

### Fase 4: Dashboard Integrata, Reportistica & Esportazione
*   **Durata:** Settimana 11 - 12
*   **Attività:**
    *   **Dashboard Mensile Interattiva (RF-701):** Sviluppo dell'interfaccia utente riepilogativa con grafici interattivi (Recharts) per visualizzare ore teoriche vs effettive, contatori dei ritardi, debito ore, ferie residue e buoni pasto maturati.
    *   **Esportazione Dati (RF-702):** Sviluppo della funzionalità di export del riepilogo in formato PDF (con layout grafico istituzionale) e CSV per agevolare la consegna al superiore o all'amministrazione.
    *   **Archiviazione e Storico (RF-703):** Sviluppo del sistema di salvataggio delle simulazioni storiche nel database.
    *   **Ottimizzazione RNF (RNF-001, RNF-002):** Revisione dell'usabilità dell'interfaccia mobile e ottimizzazione delle performance di calcolo (tempi di risposta inferiori a 1 secondo).
*   **Deliverable:**
    *   Release Beta del simulatore disponibile per una platea allargata di utenti (es. un intero dipartimento pilota).
    *   Funzionalità di esportazione PDF/CSV completata e validata.

---

### Fase 5: Integrazioni di Sicurezza, Test di Accettazione & Lancio (Go-Live)
*   **Durata:** Settimana 13 - 14
*   **Attività:**
    *   **Integrazione Sicurezza (RNF-004):** Configurazione del Single Sign-On (SSO/SAML2) con l'Active Directory aziendale e cifratura dei dati a riposo e in transito.
    *   **Gestione Eccezioni (Coper oil e Dirigenti):** Configurazione dei controlli per disattivare flessibilità/recuperi per Coper oil e semplificare l'interfaccia dei Dirigenti.
    *   **Vulnerability & Performance Testing:** Esecuzione di stress test per garantire la disponibilità del 99,5% (RNF-003) e penetration test di sicurezza.
    *   **Formazione e Documentazione:** Redazione del Manuale Utente e sessioni di formazione per l'Ufficio del Personale e i Responsabili di Funzione.
    *   **Go-Live:** Deployment dell'applicazione nell'infrastruttura di produzione definitiva.
*   **Deliverable:**
    *   Sistema in produzione pienamente operativo.
    *   Certificato di collaudo e accettazione firmato.
    *   Manuale d'uso e video tutorial per il personale.
