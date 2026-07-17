# Interactive Simulator "Attendance and Hours Management"

Welcome to the official repository of the **Interactive Simulator "Attendance and Hours Management"**

This simulator is designed to guide employees in the practical understanding of rules regarding entry, exit, flexibility, recoveries, permits/leaves, and meal vouchers, eliminating interpretative uncertainty and reducing the administrative workload of the Human Resources (HR) Department.

---

## Index
1. [Scope and Target Audience](#1-scope-and-target-audience)
2. [Glossary and Definitions](#2-glossary-and-definitions)
3. [Functional Requirements (FR)](#3-functional-requirements-fr)
4. [Simulation Logic and Business Rules](#4-simulation-logic-and-business-rules)
5. [Non-Functional Requirements (NFR)](#5-non-functional-requirements-nfr)
6. [System Architecture](#6-system-architecture)
7. [Recommended Technologies](#7-recommended-technologies)
8. [Known Constraints and Limitations](#8-known-constraints-and-limitations)
9. [Attachments Required for Implementation](#9-attachments-required-for-implementation)

---

## 1. Scope and Target Audience

The interactive simulator is designed as a self-service tool to support:
*   **Employees (operators, clerks, middle managers, executives):** to understand flexibility windows, simulate real or hypothetical clock-ins, plan recoveries for delays or short permits, and verify meal voucher eligibility.
*   **Functional Managers / Supervisors:** to facilitate the tracking of recoveries and requests for overtime or absence.
*   **HR Department:** to reduce the volume of repetitive inquiries and clarifications regarding the application of Section 5 of the Personnel Management Procedure.

---

## 2. Glossary and Definitions

| Term | Definition in the Simulator |
| :--- | :--- |
| **Badge** | Personal magnetic credential for clocking in/out. |
| **Schedule Flexibility** | Time window within which the start/end of ordinary work is permitted. |
| **Lateness / Delay** | Entering service beyond the allowed flexibility limit for one's profile. |
| **Permit with Recovery** | Authorized absence that must be recovered within the current calendar month. |
| **Overtime** | Work performed beyond normal working hours, approved in advance. |
| **LUL** | Libro Unico del Lavoro (Single Employment Ledger). |
| **CCNL** | National Collective Labor Agreement of reference. |
| **Smart Working** | Telecommuting mode outside the office without clocking obligations (automatic exclusion of meal vouchers). |

---

## 3. Functional Requirements (FR)

### 3.1 Employee Profiling
*   **FR-001:** Profile selection:
    *   *ApexGlobal 1* – Plant & Sales Administration
    *   *Commercial & Logistics Office*
    *   *ApexGlobal 2* – Management Offices
    *   *Executive* (exempt from clocking and from flexibility/recovery rules)
*   **FR-002:** Automatic seasonality detection:
    *   *Winter Period:* October 1st → May 31st
    *   *Summer Period:* June 1st → September 30th
*   **FR-003:** Contract type selection (Full-time / Part-time). In the case of Part-time, the system overrides with the individually agreed schedule.

### 3.2 Clock-In and Work Hours Simulation
*   **FR-101:** Manual input of times for:
    *   Morning entry
    *   Lunch break start/end
    *   Evening exit
    *   Any short departures/absences during the day
*   **FR-102:** Real-time compliance check of the entered times compared to the flexibility allowed by the profile.
*   **FR-103:** **Early Entry Alert (Red Alert):** If entry occurs before the base schedule (e.g., before 08:00 for Commercial/Logistics/Management Offices), displays: *"Early Entry Alert: This entry will not count toward regular hours or recoveries, unless approved by your supervisor."*
*   **FR-104:** Automatic classification of out-of-flexibility events as:
    *   *Lateness* (entry after the allowed flexibility limit)
    *   *Unauthorized early departure* (if departing > 30 minutes before base schedule exit)
*   **FR-105:** Automatic daily hours balance calculation (difference between simulated actual hours and profile theoretical hours).

### 3.3 Flexibility and Recoveries
*   **FR-201:** Displays profile-specific flexible windows:
    *   Flexible entry/exit windows (e.g., ±30 mins)
    *   Flexible lunch break window (with same-day recovery)
*   **FR-202:** Automatic proposal for same-day recovery (e.g., entry at 08:30 → exit at 17:30 instead of 17:00) with instant balance recalculation.
*   **FR-203:** Flexible planning of recoveries for lateness:
    *   Within the same day (in fractions of 15 minutes)
    *   During subsequent days of the same calendar month
*   **FR-204:** Simulation of remaining monthly hour debt resolution via:
    *   Deduction from remaining holiday balances
    *   Direct payslip deduction
    *   Highlighting the authorization form to be filled (**Annex 4**).
*   **FR-205:** **Cumulative Lateness Warning:** Tracking of monthly delays and generation of warnings (yellow/red) if exceeding:
    *   3 delays in the month, or
    *   2 total hours of delay in the month
    *(Reference: prompt notification to the Employer and potential disciplinary actions)*.

### 3.4 Permits with Recovery
*   **FR-301:** Simulation of permit requests with recovery by specifying date, time window, and reason.
*   **FR-302:** Daily limit verification: permit duration must not exceed **3 working hours per day**.
*   **FR-303:** **Safety Block:** If the simulated permit exceeds 3 hours, the system blocks the simulation and proposes using full-day leave/holidays instead.
*   **FR-304:** Calculation of hours to recover and presentation of a recovery calendar within the calendar month in minimum fractions of 15 minutes.
*   **FR-305:** Month-end impact simulation in case of failed recovery (leave deduction or payslip deduction).

### 3.5 Overtime
*   **FR-401:** Simulation of overtime requests (date, hours, reason) filtered by profile:
    *   Enabled for *Clerks* and *Operators*.
    *   Disabled for *Middle Managers (ApexGlobal 2)* and *Executives* (exempt from overtime pay by contract).
*   **FR-402:** Calculation of overtime pay net of any recovery hours still outstanding in the month.
*   **FR-403:** Visual status indicating *"Pending supervisor approval"*.

### 3.6 Meal Vouchers
*   **FR-501:** Automatic calculation of meal voucher eligibility:
    *   Minimum **4 hours worked** for weekdays.
    *   Minimum **6 hours worked** for holidays and weekends.
*   **FR-502:** Automatic exclusion of meal vouchers in case of:
    *   Days of absence (sickness, holidays, daily leaves)
    *   Smart Working days
    *   Business trips with meal expense reimbursement
*   **FR-503:** Visual monthly indicator: *"Meal Vouchers Earned / Eligible Simulation Days"*.

### 3.7 Absences
*   **FR-601:** *Sickness:* Input of notice call time. If notified after **09:30**, a non-compliance alert is generated according to company guidelines.
*   **FR-602:** *Holidays / Personal Leave:* Request with verification of minimum pre-notice of at least **3 days** (except emergencies) and real-time check of remaining balances.
*   **FR-603:** *Law 104/92 Leaves:* Request with minimum pre-notice of at least **3 working days**, with an alert reminding that the Employer reserves the right to defer the leave for urgent organizational needs.
*   **FR-604:** Dynamic updates of the attendance calendar and instant recalculation of the meal voucher counter.

### 3.8 Summary and Reports
*   **FR-701:** Interactive monthly dashboard with KPIs:
    *   Theoretical vs actual hours worked
    *   Overall balance (credit/debt)
    *   Cumulative delays (with threshold indicators)
    *   Permits with recovery status (requested, recovered, remaining)
    *   Remaining holiday balances
    *   Meal vouchers earned in the month
*   **FR-702:** Export simulation summary in **PDF/CSV** format to share with supervisors or HR.
*   **FR-703:** History of saved simulations for future reference.

---

## 4. Simulation Logic and Business Rules

The simulator strictly applies the following decision logics derived from the Personnel Management Procedure.

### 4.1 Schedules and Flexibility Matrix

| Profile | Season | Base Schedule | Lunch Break | Entry Flexibility | Exit Flexibility | Lunch Flexibility |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **ApexGlobal 1 – Plant/Sales Admin** | Winter | Daily: 07:30-16:30<br>1st Shift: 06:00-14:00<br>2nd Shift: 14:00-22:00 | 12:30-13:30 (Daily) | None | None | None |
| **ApexGlobal 1 – Plant/Sales Admin** | Summer | Daily: 07:15-14:30<br>1st Shift: 06:00-12:33<br>2nd Shift: 14:30-21:03 | 12:30-13:12 (Daily) | None | None | None |
| **Commercial/Logistics** | Winter | Entry: 08:00<br>Exit: 17:00 | 1h (12:30-13:30) | +30 min (max 08:30, not before 08:00) | Same-day recovery | +30 min (max 14:00) |
| **Commercial/Logistics** | Summer | Entry: 08:00<br>Exit: 15:33 | 1h (12:30-13:30) | +30 min (max 08:30, not before 08:00) | Same-day recovery | +30 min (max 14:00) |
| **ApexGlobal 2 – Management Offices** | All Year | Entry: 08:30<br>Exit Mon-Thu: 17:18<br>Exit Fri: 14:03 | 0.45h (12:30-13:15) | ±30 min (08:00-09:00) | Same-day recovery | +30 min (max 13:45);<br>Friday: no break |

*Implementation Notes:*
*   Part-time schedules override the tables above with individually agreed hours.
*   For **ApexGlobal 2 (Management Offices)**, Friday is continuous work and does not include a lunch break.

### 4.2 Lateness Calculation and Recovery Rule
```text
IF (actual_entry > base_entry + max_flexibility) THEN
    status = "LATENESS"
    debt_minutes = difference(actual_entry, base_entry)

    IF (actual_exit >= base_exit + debt_minutes) THEN
        recovery_status = "RECOVERED_SAME_DAY"
    ELSE IF (existing_recovery_minutes_month >= debt_minutes) THEN
        recovery_status = "RECOVERED_IN_MONTH"
    ELSE
        recovery_status = "REMAINING_DEBT"
        action = "HOLIDAY_DEDUCTION" OR "PAYSLIP_DEDUCTION"
    END IF
END IF
```

### 4.3 Permit with Recovery Rule
```text
IF (permit_duration_minutes > 180) THEN
    ERROR: "Exceeded 3 hours. Please use full-day holiday/leave instead."
ELSE
    status = "AUTHORIZED_PERMIT_WITH_RECOVERY"
    recovery_required = permit_duration_minutes
    deadline = last_working_day_of_current_month
END IF
```

### 4.4 Meal Voucher Rule
```text
IF (daily_absences > 0 OR smart_working == TRUE OR business_trip == TRUE) THEN
    meal_vouchers = 0
ELSE IF (day_type == "weekday" AND worked_hours >= 4) THEN
    meal_vouchers = 1
ELSE IF (day_type == "holiday/weekend" AND worked_hours >= 6) THEN
    meal_vouchers = 1
ELSE
    meal_vouchers = 0
END IF
```

### 4.5 Overtime Rule
```text
IF (profile IN ["clerk", "operator"] AND supervisor_approval == TRUE) THEN
    overtime_hours = actual_hours - standard_hours
    net_overtime_hours = overtime_hours - outstanding_recovery_hours_month
    payable_overtime = net_overtime_hours
ELSE IF (profile IN ["middle_manager", "executive"]) THEN
    payable_overtime = 0  // Exempt from overtime pay
END IF
```

---

## 5. Non-Functional Requirements (NFR)

| ID | Requirement | Description |
| :--- | :--- | :--- |
| **NFR-001** | **Usability** | Responsive interface (optimized for desktop and mobile). Learning curve under 5 minutes. |
| **NFR-002** | **Performance** | Balance and alert calculations under 1 second. |
| **NFR-003** | **Reliability** | 99.5% service availability guaranteed during critical working windows (07:00 – 22:00). |
| **NFR-004** | **Security** | Active Directory SSO integration. TLS 1.3 in transit, AES-256 at rest. GDPR compliance. |
| **NFR-005** | **Maintainability**| Config-driven modular architecture for easy updates to schedules and CCNL rules. |
| **NFR-006** | **Multilingual** | Default and primary language: English. Extensible localization architecture. |
| **NFR-007** | **Audit Trail** | Logs of simulated scenarios (metadata: user, timestamp, parameters) for analytics. |

---

## 6. System Architecture

The system utilizes a standard three-tier architecture to ensure scalability, security, and maintainability.

```text
┌─────────────────┐
│   Web Client    │  ← React (Browser / Mobile)
│   / Mobile App  │
└────────┬────────┘
         │ HTTPS / REST / GraphQL
┌────────▼────────┐
│   API Gateway   │  ← SSO Authentication, Rate Limiting
└────────┬────────┘
         │
┌────────▼────────┐
│  Business Logic │  ← Rules Engine (Node.js / Python)
│   Engine        │    · Time and overtime computation
│                 │    · Flexibility and recoveries
│                 │    · Meal vouchers and absences
└────────┬────────┘
         │
┌────────▼────────┐
│   Database      │  ← PostgreSQL (master data + history)
│                 │    Redis (sessions / real-time cache)
└─────────────────┘
```

---

## 7. Recommended Technologies

### 7.1 Frontend Stack
*   **Framework:** React 18+ with TypeScript (strongly-typed for robust time operations).
*   **CSS Engine:** Tailwind CSS for a modern, responsive layout matching institutional color schemes.
*   **Date Management:** `date-fns` or `Luxon` for robust time window and zone handling.
*   **Charts:** `Recharts` for interactive dashboard widgets.

### 7.2 Backend Stack
*   **API Framework:** Node.js (NestJS) or Python (FastAPI).
*   **Database:** PostgreSQL 15+ for structured time and JSON records.
*   **Cache:** Redis for active user sessions and caching.

---

## 8. Known Constraints and Limitations

1.  **BioRefine S.r.l.:** Standard flexibility, lateness (Section 5.2.1), and permit recoveries (Section 5.2.2) **do not apply** to BioRefine. The simulator must deactivate these rules dynamically based on company profiling.
2.  **Executives:** Exempt from standard clock-ins and overtime pay. Sickness notifications and leave notices still apply but standard time balances are simplified.
3.  **Smart Working:** Exempt from physical clock-ins but must be recorded. Meal vouchers are automatically excluded.
4.  **Value of Simulation:** A clear disclaimer must be visible at all times stating that results are strictly informational and do not override official HR systems or paperwork.

---

## 9. Attachments Required for Implementation

*   [ ] **Master Registry:** Employee list, department, schedule profiles, and details for part-time.
*   [ ] **Holiday Calendar:** Official company and national calendars.
*   [ ] **Initial Balances:** Holiday and permit balances.
*   [ ] **CCNL Guidelines:** Specific contract agreements and derogations.
*   [ ] **Brand Identity:** Palette and logo specifications.
