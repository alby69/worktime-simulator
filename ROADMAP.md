# Implementation Roadmap – "Attendance and Hours Management" Simulator

This document describes the strategic development plan, divided into detailed phases, for the implementation of the **Interactive Simulator "Attendance and Hours Management"**.

---

## Phases and Timelines Table

| Phase | Title | Duration | Main Objective | Key Deliverable |
| :--- | :--- | :--- | :--- | :--- |
| **Phase 1** | Analysis & Design | 3 weeks | Define specifications, UX wireframes, and technical architecture. | Analysis document, UI mockup, and DB schema. |
| **Phase 2** | Core Development & Rules Engine | 4 weeks | Implement profiling, virtual clock-in, and base rules. | Rules Engine API, Clock-In Interface. |
| **Phase 3** | Logic Modules & Alerts | 3 weeks | Develop absences, meal vouchers, and lateness alert workflows. | Alpha version with full business logic. |
| **Phase 4** | Dashboard, Reports & Export | 2 weeks | Develop the summary dashboard and PDF/CSV export. | Beta version with dashboard and export active. |
| **Phase 5** | Testing, Integration & Go-Live | 2 weeks | Complete bug fixing, SSO integration, and production launch. | Production-ready system (Go-Live). |

---

## Detailed Development Phases

### Phase 1: Analysis, Design & Initial Setup
*   **Duration:** Weeks 1 - 3
*   **Activities:**
    *   **Kick-off Meeting:** Alignment with the HR Department and IT representatives.
    *   **Detailed Requirements Gathering:** Analysis of employee master registries, holiday calendars, and contracts (Full-time/Part-time).
    *   **UX/UI Design:** Creation of high-fidelity mockups for desktop and mobile (focusing on ease of use for factory operators).
    *   **Architecture and Data Modeling:** Database design (PostgreSQL) and API endpoints definition.
    *   **Development Setup:** Initializing code repositories, CI/CD pipelines (GitHub Actions), and Docker containers.
*   **Deliverables:**
    *   Detailed Functional and Technical Specifications (DTS).
    *   User interface wireframes and mockups.
    *   Entity-Relationship (ER) database schema.

---

### Phase 2: Core Development, Profiling & Base Rules Engine
*   **Duration:** Weeks 4 - 7
*   **Activities:**
    *   **Profiling Module (FR-001, FR-002, FR-003):** Development of profile management (ApexGlobal 1, Commercial & Logistics Office, ApexGlobal 2, Executives) with automatic seasonality handling (Winter/Summer) and Part-time support.
    *   **Database Setup:** Table implementation and migrations on PostgreSQL.
    *   **Virtual Clock-In Module (FR-101, FR-102, FR-105):** UI and APIs for simulating morning entry, lunch break, and evening exit times.
    *   **Base Rules Engine (FR-103, FR-104):** Algorithms to check real-time flexibility, daily hours balance, and the Red Alert for unauthorized early entry.
*   **Deliverables:**
    *   Base user dashboard with a functioning clock-in simulator form.
    *   Backend API for flexibility and daily hours balance calculations.
    *   Local test environment (Dockerized) with mock data.

---

### Phase 3: Logical Modules (Absences, Meal Vouchers, Overtime) & Alerts
*   **Duration:** Weeks 8 - 10
*   **Activities:**
    *   **Lateness & Recovery Management (FR-201, FR-202, FR-203, FR-204, FR-205):** Same-day and monthly recovery workflows. Cumulative lateness warnings (3 delays or 2 hours monthly limits).
    *   **Permit with Recovery (FR-301 → FR-305):** 3-hour daily limit enforcement, safety blocks, and 15-minute fraction planning.
    *   **Overtime Module (FR-401, FR-402, FR-403):** Approved net overtime calculations for operators and clerks; "Pending approval" state implementation.
    *   **Meal Voucher Module (FR-501, FR-502, FR-503):** Automatic eligibility computation, excluding Smart Working, business trips, and absences.
    *   **Absences Module (FR-601 → FR-604):** Workflows for Sickness (alert if notified after 09:30), Holidays (3-day pre-notice check and remaining balance), and Law 104 Permits (3-day pre-notice check).
*   **Deliverables:**
    *   Alpha release of the simulator.
    *   Fully implemented and tested rules engine.
    *   Internal user acceptance testing (HR + select beta testers).

---

### Phase 4: Integrated Dashboard, Reporting & Export
*   **Duration:** Weeks 11 - 12
*   **Activities:**
    *   **Interactive Monthly Dashboard (FR-701):** Summary interface with charts (Recharts) showing theoretical vs actual hours, delays, holiday balances, and meal vouchers earned.
    *   **Data Export (FR-702):** PDF (corporate branding) and CSV export of simulation summaries.
    *   **History & Archive (FR-703):** Saved simulations catalog in PostgreSQL.
    *   **NFR Optimizations (NFR-001, NFR-002):** Responsive interface review and sub-second calculation performance tuning.
*   **Deliverables:**
    *   Beta release available to a wider pilot user group.
    *   Completed PDF/CSV export functionality.

---

### Phase 5: Security Integrations, Acceptance Tests & Launch (Go-Live)
*   **Duration:** Weeks 13 - 14
*   **Activities:**
    *   **Security Integration (NFR-004):** Single Sign-On (SSO/SAML2) with corporate Active Directory, encryption at rest and in transit.
    *   **Exemption Management:** Rules bypass logic configured for BioRefine S.r.l. and simplified interface for Executives.
    *   **Vulnerability & Performance Testing:** Stress tests (99.5% availability NFR) and penetration testing.
    *   **Training & Documentation:** User manuals, tutorial videos, and training sessions for functional managers and HR.
    *   **Go-Live:** Deployment to production servers.
*   **Deliverables:**
    *   Live production environment.
    *   Signed acceptance testing certification.
    *   User guides and documentation.
