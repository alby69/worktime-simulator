export type CompanyType = 'ApexGlobal' | 'BioRefine' | 'EnergyCorp' | 'EcoFuel';
export type ProfileId =
  | 'apexglobal1_daily'
  | 'apexglobal1_shift1'
  | 'apexglobal1_shift2'
  | 'comm_log'
  | 'apexglobal2'
  | 'executive'
  | 'energycorp1_daily'
  | 'energycorp1_shift1'
  | 'energycorp1_shift2'
  | 'energycorp2';

export type LeaveType = 'none' | 'sickness' | 'holiday' | 'law104' | 'smart_working' | 'business_trip';

export interface ShortAbsence {
  start: string; // HH:MM
  end: string; // HH:MM
}

export interface DailySimulationInput {
  date: string; // YYYY-MM-DD
  company: CompanyType;
  profileId: ProfileId;
  isPartTime: boolean;
  partTimeHours?: number; // defaults to agreed schedule hours if undefined
  actualEntry?: string; // HH:MM
  actualLunchStart?: string; // HH:MM
  actualLunchEnd?: string; // HH:MM
  actualExit?: string; // HH:MM
  shortAbsences?: ShortAbsence[];
  leaveType: LeaveType;
  sicknessNoticeTime?: string; // HH:MM
  requestDate?: string; // YYYY-MM-DD (when holidays/law104 requested, for pre-notice validation)
  permitWithRecovery?: {
    start: string; // HH:MM
    end: string; // HH:MM
    reason: string;
  };
  overtimeRequested?: boolean;
  overtimeApproved?: boolean;
}

export interface DailySimulationResult {
  date: string;
  theoreticalHours: number; // in hours
  workedHours: number; // in hours
  balanceHours: number; // workedHours - theoreticalHours (in hours)
  latenessMinutes: number; // minutes
  earlyEntryAlert: boolean; // true if entry before allowed limit
  unauthorizedEarlyDeparture: boolean;
  mealVouchersEarned: number;
  sicknessAlert: boolean; // if notification after 09:30
  noticeAlert: boolean; // if holiday/law104 notice is < 3 days
  permitBlock: boolean; // if permit > 3 hours
  permitMinutes: number;
  overtimeHours: number; // approved and net of recovery
  statusMessage: string;
  alerts: { type: 'red' | 'yellow' | 'info' | 'success'; message: string }[];
}

// ----------------------------------------------------
// Generalized Config-driven Rule Engine Interfaces
// ----------------------------------------------------

export interface ScheduleDetails {
  theoreticalMinutes: number;
  baseEntryMin: number;
  baseExitMin: number;
  hasLunchBreak: boolean;
  baseLunchDuration?: number;
  baseLunchStart?: number;
  baseLunchEnd?: number;
  flexEntryMins?: number;
  flexEntryType?: 'plus' | 'plusminus' | 'none';
  flexExitAllowed?: boolean;
  flexLunchMins?: number;
  earlyEntryLimitMin?: number; // Minutes past midnight before which early entry warning triggers
}

export interface ProfileRulesConfig {
  id: ProfileId;
  name: string;
  isExecutive?: boolean;
  overtimeEligible: boolean;
  schedules: {
    winter: {
      default: ScheduleDetails;
      byDay?: Record<number, ScheduleDetails>; // Override by day of week (0-6)
    };
    summer: {
      default: ScheduleDetails;
      byDay?: Record<number, ScheduleDetails>;
    };
  };
}

export interface CompanyConfig {
  id: CompanyType;
  name: string;
  deactivateLatenessAndFlexibility: boolean;
}

// ----------------------------------------------------
// Map Legacy names for Backward Compatibility
// ----------------------------------------------------
export function normalizeCompany(company: CompanyType): CompanyType {
  if (company === 'EnergyCorp') return 'ApexGlobal';
  if (company === 'EcoFuel') return 'BioRefine';
  return company;
}

export function normalizeProfileId(profileId: ProfileId): ProfileId {
  if (profileId === 'energycorp1_daily') return 'apexglobal1_daily';
  if (profileId === 'energycorp1_shift1') return 'apexglobal1_shift1';
  if (profileId === 'energycorp1_shift2') return 'apexglobal1_shift2';
  if (profileId === 'energycorp2') return 'apexglobal2';
  return profileId;
}

// Company Rule Configuration Registry
export const COMPANY_REGISTRY: Record<'ApexGlobal' | 'BioRefine', CompanyConfig> = {
  ApexGlobal: {
    id: 'ApexGlobal',
    name: 'ApexGlobal S.p.A.',
    deactivateLatenessAndFlexibility: false
  },
  BioRefine: {
    id: 'BioRefine',
    name: 'BioRefine S.r.l.',
    deactivateLatenessAndFlexibility: true
  }
};

// Profile Schedule Config Registry
export const PROFILE_REGISTRY: Record<Exclude<ProfileId, 'energycorp1_daily' | 'energycorp1_shift1' | 'energycorp1_shift2' | 'energycorp2'>, ProfileRulesConfig> = {
  apexglobal1_daily: {
    id: 'apexglobal1_daily',
    name: 'ApexGlobal 1 - Plant & Sales Admin Daily',
    overtimeEligible: true,
    schedules: {
      winter: {
        default: {
          theoreticalMinutes: 8 * 60,
          baseEntryMin: 7 * 60 + 30, // 07:30
          baseExitMin: 16 * 60 + 30, // 16:30
          hasLunchBreak: true,
          baseLunchDuration: 60,
          baseLunchStart: 12 * 60 + 30,
          baseLunchEnd: 13 * 60 + 30,
          flexEntryType: 'none'
        }
      },
      summer: {
        default: {
          theoreticalMinutes: 6 * 60 + 33, // 6h 33m
          baseEntryMin: 7 * 60 + 15, // 07:15
          baseExitMin: 14 * 60 + 30, // 14:30
          hasLunchBreak: true,
          baseLunchDuration: 42,
          baseLunchStart: 12 * 60 + 30,
          baseLunchEnd: 13 * 60 + 12,
          flexEntryType: 'none'
        }
      }
    }
  },
  apexglobal1_shift1: {
    id: 'apexglobal1_shift1',
    name: 'ApexGlobal 1 - Shift 1',
    overtimeEligible: true,
    schedules: {
      winter: {
        default: {
          theoreticalMinutes: 8 * 60,
          baseEntryMin: 6 * 60, // 06:00
          baseExitMin: 14 * 60, // 14:00
          hasLunchBreak: false
        }
      },
      summer: {
        default: {
          theoreticalMinutes: 6 * 60 + 33,
          baseEntryMin: 6 * 60, // 06:00
          baseExitMin: 12 * 60 + 33, // 12:33
          hasLunchBreak: false
        }
      }
    }
  },
  apexglobal1_shift2: {
    id: 'apexglobal1_shift2',
    name: 'ApexGlobal 1 - Shift 2',
    overtimeEligible: true,
    schedules: {
      winter: {
        default: {
          theoreticalMinutes: 8 * 60,
          baseEntryMin: 14 * 60, // 14:00
          baseExitMin: 22 * 60, // 22:00
          hasLunchBreak: false
        }
      },
      summer: {
        default: {
          theoreticalMinutes: 6 * 60 + 33,
          baseEntryMin: 14 * 60 + 30, // 14:30
          baseExitMin: 21 * 60 + 3, // 21:03
          hasLunchBreak: false
        }
      }
    }
  },
  comm_log: {
    id: 'comm_log',
    name: 'Commercial & Logistics Office',
    overtimeEligible: true,
    schedules: {
      winter: {
        default: {
          theoreticalMinutes: 8 * 60,
          baseEntryMin: 8 * 60, // 08:00
          baseExitMin: 17 * 60, // 17:00
          hasLunchBreak: true,
          baseLunchDuration: 60,
          baseLunchStart: 12 * 60 + 30,
          baseLunchEnd: 13 * 60 + 30,
          flexEntryMins: 30,
          flexEntryType: 'plus', // max 08:30, not before 08:00
          flexExitAllowed: true,
          flexLunchMins: 30,
          earlyEntryLimitMin: 8 * 60 // 08:00
        }
      },
      summer: {
        default: {
          theoreticalMinutes: 6 * 60 + 33,
          baseEntryMin: 8 * 60, // 08:00
          baseExitMin: 15 * 60 + 33, // 15:33
          hasLunchBreak: true,
          baseLunchDuration: 60,
          baseLunchStart: 12 * 60 + 30,
          baseLunchEnd: 13 * 60 + 30,
          flexEntryMins: 30,
          flexEntryType: 'plus', // max 08:30, not before 08:00
          flexExitAllowed: true,
          flexLunchMins: 30,
          earlyEntryLimitMin: 8 * 60 // 08:00
        }
      }
    }
  },
  apexglobal2: {
    id: 'apexglobal2',
    name: 'ApexGlobal 2 - Management Offices',
    overtimeEligible: false,
    schedules: {
      winter: {
        default: {
          theoreticalMinutes: 8 * 60 + 3, // 8h 3m
          baseEntryMin: 8 * 60 + 30, // 08:30
          baseExitMin: 17 * 60 + 18, // 17:18
          hasLunchBreak: true,
          baseLunchDuration: 45,
          baseLunchStart: 12 * 60 + 30,
          baseLunchEnd: 13 * 60 + 15,
          flexEntryMins: 30,
          flexEntryType: 'plusminus', // ±30 mins so (08:00 - 09:00)
          flexExitAllowed: true,
          flexLunchMins: 30,
          earlyEntryLimitMin: 8 * 60 // 08:00
        },
        byDay: {
          5: { // Friday
            theoreticalMinutes: 5 * 60 + 3, // 5h 33m
            baseEntryMin: 8 * 60 + 30, // 08:30
            baseExitMin: 14 * 60 + 3, // 14:03
            hasLunchBreak: false,
            flexEntryMins: 30,
            flexEntryType: 'plusminus',
            flexExitAllowed: true,
            flexLunchMins: 0,
            earlyEntryLimitMin: 8 * 60 // 08:00
          }
        }
      },
      summer: {
        default: {
          theoreticalMinutes: 8 * 60 + 3, // 8h 3m
          baseEntryMin: 8 * 60 + 30, // 08:30
          baseExitMin: 17 * 60 + 18, // 17:18
          hasLunchBreak: true,
          baseLunchDuration: 45,
          baseLunchStart: 12 * 60 + 30,
          baseLunchEnd: 13 * 60 + 15,
          flexEntryMins: 30,
          flexEntryType: 'plusminus',
          flexExitAllowed: true,
          flexLunchMins: 30,
          earlyEntryLimitMin: 8 * 60 // 08:00
        },
        byDay: {
          5: { // Friday
            theoreticalMinutes: 5 * 60 + 3, // 5h 33m
            baseEntryMin: 8 * 60 + 30, // 08:30
            baseExitMin: 14 * 60 + 3, // 14:03
            hasLunchBreak: false,
            flexEntryMins: 30,
            flexEntryType: 'plusminus',
            flexExitAllowed: true,
            flexLunchMins: 0,
            earlyEntryLimitMin: 8 * 60 // 08:00
          }
        }
      }
    }
  },
  executive: {
    id: 'executive',
    name: 'Executive Profile',
    isExecutive: true,
    overtimeEligible: false,
    schedules: {
      winter: {
        default: {
          theoreticalMinutes: 8 * 60,
          baseEntryMin: 9 * 60,
          baseExitMin: 17 * 60,
          hasLunchBreak: false
        }
      },
      summer: {
        default: {
          theoreticalMinutes: 8 * 60,
          baseEntryMin: 9 * 60,
          baseExitMin: 17 * 60,
          hasLunchBreak: false
        }
      }
    }
  }
};

export function parseTimeToMinutes(time: string): number {
  if (!time) return 0;
  const [h, m] = time.split(':').map(Number);
  if (isNaN(h) || isNaN(m)) return 0;
  return h * 60 + m;
}

export function formatMinutesToTime(totalMinutes: number): string {
  const sign = totalMinutes < 0 ? '-' : '';
  const absMin = Math.abs(totalMinutes);
  const h = Math.floor(absMin / 60);
  const m = Math.round(absMin % 60);
  return `${sign}${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function getSeason(dateStr: string): 'winter' | 'summer' {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return 'winter';
  const month = date.getMonth() + 1; // 1-indexed
  // Summer: June 1st (6) to September 30th (9)
  if (month >= 6 && month <= 9) {
    return 'summer';
  }
  return 'winter';
}

export function getDayOfWeek(dateStr: string): number {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return 1; // default Monday
  return date.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
}

export function isHoliday(dateStr: string): boolean {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return false;
  const day = date.getDay();
  if (day === 0) return true; // Sunday is holiday
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const fixedHolidays = [
    '1-1',   // New Year
    '1-6',   // Epiphany
    '4-25',  // Liberation Day
    '5-1',   // Labor Day
    '6-2',   // Republic Day
    '8-15',  // Assumption
    '11-1',  // All Saints
    '12-8',  // Immaculate Conception
    '12-25', // Christmas
    '12-26', // St. Stephen
  ];
  return fixedHolidays.includes(`${m}-${d}`);
}

export function getNoticeDays(requestDate: string, targetDate: string): number {
  if (!requestDate || !targetDate) return 99;
  const req = new Date(requestDate);
  const tar = new Date(targetDate);
  if (isNaN(req.getTime()) || isNaN(tar.getTime())) return 99;
  const diffTime = tar.getTime() - req.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

export function calculateDay(input: DailySimulationInput): DailySimulationResult {
  const { date, leaveType } = input;
  const rawCompany = normalizeCompany(input.company);
  const companyKey = (rawCompany === 'BioRefine' || rawCompany === 'EcoFuel') ? 'BioRefine' : 'ApexGlobal';
  const profileKey = normalizeProfileId(input.profileId);

  const companyConfig = COMPANY_REGISTRY[companyKey];
  const profileConfig = PROFILE_REGISTRY[profileKey as Exclude<ProfileId, 'energycorp1_daily' | 'energycorp1_shift1' | 'energycorp1_shift2' | 'energycorp2'>];

  const season = getSeason(date);
  const dayOfWeek = getDayOfWeek(date); // 0=Sun, 1=Mon, ..., 5=Fri, 6=Sat
  const isWeekendOrFestive = isHoliday(date) || dayOfWeek === 0 || dayOfWeek === 6;

  // Resolve Schedule based on Registry Config
  const seasonalConfig = profileConfig.schedules[season];
  const schedule: ScheduleDetails = (seasonalConfig.byDay && seasonalConfig.byDay[dayOfWeek])
    ? seasonalConfig.byDay[dayOfWeek]
    : seasonalConfig.default;

  let theoreticalMinutes = schedule.theoreticalMinutes;

  // Part-time overrides
  if (input.isPartTime && input.partTimeHours !== undefined) {
    theoreticalMinutes = Math.round(input.partTimeHours * 60);
  }

  // Result structure
  const result: DailySimulationResult = {
    date,
    theoreticalHours: theoreticalMinutes / 60,
    workedHours: 0,
    balanceHours: 0,
    latenessMinutes: 0,
    earlyEntryAlert: false,
    unauthorizedEarlyDeparture: false,
    mealVouchersEarned: 0,
    sicknessAlert: false,
    noticeAlert: false,
    permitBlock: false,
    permitMinutes: 0,
    overtimeHours: 0,
    statusMessage: '',
    alerts: []
  };

  // If there's an absence leave
  if (leaveType !== 'none') {
    result.workedHours = 0;
    result.balanceHours = -result.theoreticalHours;

    if (leaveType === 'smart_working') {
      result.statusMessage = 'Smart Working day recorded. No meal voucher is due.';
      result.workedHours = result.theoreticalHours; // counts as worked for balances
      result.balanceHours = 0;
      result.alerts.push({ type: 'info', message: 'Smart Working day: Exempt from clock-in, no meal voucher.' });
    } else if (leaveType === 'business_trip') {
      result.statusMessage = 'Business Trip day recorded. Meal expenses reimbursed, no meal voucher.';
      result.workedHours = result.theoreticalHours;
      result.balanceHours = 0;
      result.alerts.push({ type: 'info', message: 'Business Trip: Meal expenses reimbursed (no voucher).' });
    } else if (leaveType === 'sickness') {
      result.statusMessage = 'Sickness absence recorded.';
      if (input.sicknessNoticeTime) {
        const sicknessTime = parseTimeToMinutes(input.sicknessNoticeTime);
        const limitTime = 9 * 60 + 30; // 09:30
        if (sicknessTime > limitTime) {
          result.sicknessAlert = true;
          result.alerts.push({
            type: 'red',
            message: `Non-compliance: Sickness communicated at ${input.sicknessNoticeTime}, which is after the 09:30 guideline limit.`
          });
        } else {
          result.alerts.push({ type: 'success', message: `Sickness communicated on time at ${input.sicknessNoticeTime}.` });
        }
      }
    } else if (leaveType === 'holiday') {
      result.statusMessage = 'Holiday/Leave day recorded.';
      if (input.requestDate) {
        const notice = getNoticeDays(input.requestDate, date);
        if (notice < 3) {
          result.noticeAlert = true;
          result.alerts.push({
            type: 'yellow',
            message: `Holiday request has only ${notice} day(s) notice. Minimum required is 3 days.`
          });
        } else {
          result.alerts.push({ type: 'success', message: 'Holiday request satisfies the 3 days notice requirement.' });
        }
      }
    } else if (leaveType === 'law104') {
      result.statusMessage = 'Law 104/92 Permit day recorded.';
      if (input.requestDate) {
        const notice = getNoticeDays(input.requestDate, date);
        if (notice < 3) {
          result.noticeAlert = true;
          result.alerts.push({
            type: 'yellow',
            message: `Law 104 Permit request has only ${notice} day(s) notice. Minimum required is 3 working days.`
          });
        } else {
          result.alerts.push({ type: 'success', message: 'Law 104 Permit request notice is compliant.' });
        }
      }
      result.alerts.push({
        type: 'info',
        message: 'Reminder: The Employer reserves the right to defer Law 104 permits due to urgent organizational requirements.'
      });
    }
    return result;
  }

  // For Executives: Clock-ins do not apply
  if (profileConfig.isExecutive) {
    result.workedHours = result.theoreticalHours;
    result.balanceHours = 0;
    result.mealVouchersEarned = 1; // Executives get standard voucher for worked days
    result.statusMessage = 'Executive profile: Exempt from clock-in obligations.';
    result.alerts.push({ type: 'success', message: 'Executive: Complete clock-in exemption.' });
    return result;
  }

  // Actual clock-in computation
  const actualEntryMins = parseTimeToMinutes(input.actualEntry || '');
  const actualExitMins = parseTimeToMinutes(input.actualExit || '');
  const actualLunchStartMins = parseTimeToMinutes(input.actualLunchStart || '');
  const actualLunchEndMins = parseTimeToMinutes(input.actualLunchEnd || '');

  if (!input.actualEntry || !input.actualExit) {
    result.statusMessage = 'Missing clock-in data. Please enter Entry and Exit times.';
    result.alerts.push({ type: 'yellow', message: 'Please enter Entry and Exit times to simulate worked hours.' });
    return result;
  }

  // Early entry alerts based on config-driven limits
  if (schedule.earlyEntryLimitMin !== undefined) {
    if (actualEntryMins < schedule.earlyEntryLimitMin) {
      result.earlyEntryAlert = true;
      result.alerts.push({
        type: 'red',
        message: 'Early Entry Alert (Red Alert): Entry before 08:00. This entry will not count toward regular hours or recoveries, unless approved.'
      });
    }
  }

  // Lunch break and calculations
  let actualLunchDurationMins = 0;
  if (schedule.hasLunchBreak) {
    if (input.actualLunchStart && input.actualLunchEnd) {
      actualLunchDurationMins = actualLunchEndMins - actualLunchStartMins;
      if (actualLunchDurationMins < 0) {
        result.alerts.push({ type: 'red', message: 'Error: Lunch break end time is earlier than start time.' });
        return result;
      }
    } else {
      // default lunch duration if not specified
      actualLunchDurationMins = schedule.baseLunchDuration || 0;
    }
  }

  // Short absences during the day
  let shortAbsenceMins = 0;
  if (input.shortAbsences) {
    for (const ab of input.shortAbsences) {
      const s = parseTimeToMinutes(ab.start);
      const e = parseTimeToMinutes(ab.end);
      if (e > s) {
        shortAbsenceMins += (e - s);
      }
    }
  }

  // Permit with recovery simulation (max 3 hours)
  if (input.permitWithRecovery) {
    const ps = parseTimeToMinutes(input.permitWithRecovery.start);
    const pe = parseTimeToMinutes(input.permitWithRecovery.end);
    if (pe > ps) {
      const dur = pe - ps;
      if (dur > 180) { // 3 hours limit
        result.permitBlock = true;
        result.alerts.push({
          type: 'red',
          message: 'Safety Block: Simulated permit exceeds 3 hours! Please use full-day holidays instead.'
        });
      } else {
        result.permitMinutes = dur;
        result.alerts.push({
          type: 'info',
          message: `Permit with recovery recorded: ${dur} minutes. This must be recovered by end of month.`
        });
      }
    }
  }

  // Calculate worked minutes
  const totalSpanMins = actualExitMins - actualEntryMins;
  const computedLunch = schedule.hasLunchBreak ? actualLunchDurationMins : 0;
  let workedMinutes = totalSpanMins - computedLunch - shortAbsenceMins;
  if (workedMinutes < 0) workedMinutes = 0;

  result.workedHours = workedMinutes / 60;
  result.balanceHours = (workedMinutes - theoreticalMinutes) / 60;

  // Lateness (Ritardo) and unauthorized early departure calculations based on dynamic company config
  if (!companyConfig.deactivateLatenessAndFlexibility) {
    // Lateness applies
    let allowedEntryLimit = schedule.baseEntryMin;
    if (schedule.flexEntryMins !== undefined && (schedule.flexEntryType === 'plus' || schedule.flexEntryType === 'plusminus')) {
      allowedEntryLimit = schedule.baseEntryMin + schedule.flexEntryMins;
    }

    if (actualEntryMins > allowedEntryLimit) {
      // Lateness detected
      const baseEntryRef = schedule.baseEntryMin;
      result.latenessMinutes = actualEntryMins - baseEntryRef;
      result.alerts.push({
        type: 'yellow',
        message: `Lateness detected: Entered at ${input.actualEntry}. Debt of ${result.latenessMinutes} minutes accumulated.`
      });
    }

    // Same-day recovery or monthly debt
    if (result.latenessMinutes > 0) {
      if (workedMinutes >= theoreticalMinutes) {
        result.alerts.push({
          type: 'success',
          message: 'Same-day recovery: Lateness has been fully recovered by extending worked hours today!'
        });
      } else {
        result.alerts.push({
          type: 'yellow',
          message: 'Lateness not recovered today. It will remain as monthly debt unless recovered in future days.'
        });
      }
    }

    // Unauthorized early departure
    if (actualExitMins < schedule.baseExitMin && workedMinutes < theoreticalMinutes) {
      const exitDeficit = schedule.baseExitMin - actualExitMins;
      if (exitDeficit > 30) {
        result.unauthorizedEarlyDeparture = true;
        result.alerts.push({
          type: 'red',
          message: `Unauthorized Early Departure: Left at ${input.actualExit} (${exitDeficit} mins before schedule base exit) with unmet daily balance.`
        });
      }
    }
  } else {
    // BioRefine S.r.l. exemption
    result.alerts.push({
      type: 'info',
      message: `${companyConfig.name} exemption: Standard rules for schedule flexibility, lateness, and recovery do not apply.`
    });
  }

  // Meal vouchers (Buoni Pasto) eligibility (FR-501, FR-502)
  const minHoursForVoucher = isWeekendOrFestive ? 6 : 4;
  if (result.workedHours >= minHoursForVoucher) {
    result.mealVouchersEarned = 1;
    result.alerts.push({
      type: 'success',
      message: `Meal voucher earned! Worked ${result.workedHours.toFixed(2)} hours (min required is ${minHoursForVoucher} hours).`
    });
  } else {
    result.mealVouchersEarned = 0;
    result.alerts.push({
      type: 'info',
      message: `No meal voucher: Worked hours (${result.workedHours.toFixed(2)}h) are less than the required minimum of ${minHoursForVoucher} hours.`
    });
  }

  // Overtime (FR-401, FR-402, FR-403)
  if (input.overtimeRequested) {
    if (!profileConfig.overtimeEligible) {
      result.overtimeHours = 0;
      result.alerts.push({
        type: 'yellow',
        message: 'Overtime request rejected: Middle Managers / Management profile are excluded from overtime pay.'
      });
    } else {
      if (input.overtimeApproved) {
        const excessMinutes = workedMinutes - theoreticalMinutes;
        if (excessMinutes > 0) {
          result.overtimeHours = excessMinutes / 60;
          result.alerts.push({
            type: 'success',
            message: `Overtime approved and recorded: ${result.overtimeHours.toFixed(2)} hours.`
          });
        } else {
          result.alerts.push({
            type: 'info',
            message: 'Overtime approved, but no excess hours were actually worked today.'
          });
        }
      } else {
        result.alerts.push({
          type: 'info',
          message: 'Overtime request is pending hierarchical approval.'
        });
      }
    }
  }

  result.statusMessage = `Completed standard clock-in simulation. Total worked: ${result.workedHours.toFixed(2)} hours.`;
  return result;
}

export interface MonthlySimulationResult {
  totalTheoreticalHours: number;
  totalWorkedHours: number;
  netBalanceHours: number;
  totalLatenessMinutes: number;
  totalLatenessDays: number;
  totalMealVouchers: number;
  totalOvertimeHours: number;
  remainingHolidays: number;
  latenessWarning: 'none' | 'yellow' | 'red';
  permitsWithRecoveryMins: number;
  daysSimulated: number;
}

export function calculateMonth(
  dayResults: DailySimulationResult[],
  initialHolidays: number = 20,
  company: CompanyType = 'ApexGlobal'
): MonthlySimulationResult {
  let totalTheoretical = 0;
  let totalWorked = 0;
  let totalLatenessMin = 0;
  let totalLatenessDays = 0;
  let totalVouchers = 0;
  let totalOvertime = 0;
  let totalPermitMins = 0;

  dayResults.forEach(r => {
    totalTheoretical += r.theoreticalHours;
    totalWorked += r.workedHours;
    totalLatenessMin += r.latenessMinutes;
    if (r.latenessMinutes > 0) {
      totalLatenessDays += 1;
    }
    totalVouchers += r.mealVouchersEarned;
    totalOvertime += r.overtimeHours;
    totalPermitMins += r.permitMinutes;
  });

  let latenessWarning: 'none' | 'yellow' | 'red' = 'none';
  const rawCompany = normalizeCompany(company);
  const companyKey = (rawCompany === 'BioRefine' || rawCompany === 'EcoFuel') ? 'BioRefine' : 'ApexGlobal';
  const companyConfig = COMPANY_REGISTRY[companyKey];

  if (!companyConfig.deactivateLatenessAndFlexibility) {
    if (totalLatenessDays > 3 || totalLatenessMin > 120) {
      latenessWarning = 'red';
    } else if (totalLatenessDays > 0 || totalLatenessMin > 0) {
      latenessWarning = 'yellow';
    }
  }

  const netBalance = totalWorked - totalTheoretical;

  return {
    totalTheoreticalHours: totalTheoretical,
    totalWorkedHours: totalWorked,
    netBalanceHours: netBalance,
    totalLatenessMinutes: totalLatenessMin,
    totalLatenessDays,
    totalMealVouchers: totalVouchers,
    totalOvertimeHours: totalOvertime,
    remainingHolidays: initialHolidays,
    latenessWarning,
    permitsWithRecoveryMins: totalPermitMins,
    daysSimulated: dayResults.length
  };
}
