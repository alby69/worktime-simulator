import { describe, test, expect } from 'vitest';
import {
  calculateDay,
  calculateMonth,
  getSeason,
  parseTimeToMinutes,
  formatMinutesToTime,
  normalizeCompany,
  normalizeProfileId,
  COMPANY_REGISTRY,
  PROFILE_REGISTRY
} from './rulesEngine';

describe('Rules Engine Utility Tests', () => {

  test('parseTimeToMinutes converts HH:MM correctly', () => {
    expect(parseTimeToMinutes('08:30')).toBe(510);
    expect(parseTimeToMinutes('00:00')).toBe(0);
    expect(parseTimeToMinutes('23:59')).toBe(1439);
    expect(parseTimeToMinutes('')).toBe(0);
  });

  test('formatMinutesToTime formats minutes correctly', () => {
    expect(formatMinutesToTime(510)).toBe('08:30');
    expect(formatMinutesToTime(0)).toBe('00:00');
    expect(formatMinutesToTime(-45)).toBe('-00:45');
  });

  test('getSeason identifies season based on month correctly', () => {
    expect(getSeason('2026-01-15')).toBe('winter');
    expect(getSeason('2026-07-04')).toBe('summer');
    expect(getSeason('2026-10-01')).toBe('winter');
  });

  test('normalizeCompany handles old legacy company values', () => {
    expect(normalizeCompany('EnergyCorp')).toBe('ApexGlobal');
    expect(normalizeCompany('EcoFuel')).toBe('BioRefine');
    expect(normalizeCompany('ApexGlobal')).toBe('ApexGlobal');
  });

  test('normalizeProfileId handles old legacy profile values', () => {
    expect(normalizeProfileId('energycorp2')).toBe('apexglobal2');
    expect(normalizeProfileId('energycorp1_daily')).toBe('apexglobal1_daily');
    expect(normalizeProfileId('comm_log')).toBe('comm_log');
  });

  test('registries contain expected core structures', () => {
    expect(COMPANY_REGISTRY.ApexGlobal.deactivateLatenessAndFlexibility).toBe(false);
    expect(COMPANY_REGISTRY.BioRefine.deactivateLatenessAndFlexibility).toBe(true);
    expect(PROFILE_REGISTRY.comm_log.overtimeEligible).toBe(true);
    expect(PROFILE_REGISTRY.executive.isExecutive).toBe(true);
  });

  test('calculateDay calculates normal day for Commercial & Logistics without lateness', () => {
    const result = calculateDay({
      date: '2026-07-01', // Summer, Wednesday
      company: 'ApexGlobal',
      profileId: 'comm_log',
      isPartTime: false,
      actualEntry: '08:00',
      actualLunchStart: '12:30',
      actualLunchEnd: '13:30',
      actualExit: '15:33', // theoretical summer hours: 6h 33m
      leaveType: 'none',
    });

    expect(result.workedHours).toBeCloseTo(6.55); // 6 hours and 33 minutes is 6.55 hours
    expect(result.latenessMinutes).toBe(0);
    expect(result.mealVouchersEarned).toBe(1); // >= 4 hours worked on weekday
    expect(result.earlyEntryAlert).toBe(false);
  });

  test('calculateDay calculates lateness correctly beyond margin limit for Commercial & Logistics', () => {
    const result = calculateDay({
      date: '2026-07-01', // Wednesday
      company: 'ApexGlobal',
      profileId: 'comm_log',
      isPartTime: false,
      actualEntry: '08:45', // base is 08:00, limit is 08:30. Lateness computed from 08:00 -> 45 mins delay
      actualLunchStart: '12:30',
      actualLunchEnd: '13:30',
      actualExit: '16:00',
      leaveType: 'none',
    });

    expect(result.latenessMinutes).toBe(45);
    expect(result.alerts.some(a => a.type === 'yellow' && a.message.includes('Lateness detected'))).toBe(true);
  });

  test('calculateDay respects BioRefine exemptions: no lateness calculated', () => {
    const result = calculateDay({
      date: '2026-07-01',
      company: 'BioRefine', // EXEMPT
      profileId: 'comm_log',
      isPartTime: false,
      actualEntry: '09:15',
      actualLunchStart: '12:30',
      actualLunchEnd: '13:30',
      actualExit: '16:00',
      leaveType: 'none',
    });

    expect(result.latenessMinutes).toBe(0); // Lateness is 0 because BioRefine is exempt!
    expect(result.alerts.some(a => a.message.includes('BioRefine S.r.l. exemption'))).toBe(true);
  });

  test('calculateDay triggers red alert for Early Entry before 08:00', () => {
    const result = calculateDay({
      date: '2026-07-01',
      company: 'ApexGlobal',
      profileId: 'comm_log',
      isPartTime: false,
      actualEntry: '07:45', // Early entry
      actualLunchStart: '12:30',
      actualLunchEnd: '13:30',
      actualExit: '15:33',
      leaveType: 'none',
    });

    expect(result.earlyEntryAlert).toBe(true);
    expect(result.alerts.some(a => a.type === 'red' && a.message.includes('Early Entry Alert'))).toBe(true);
  });

  test('calculateDay triggers non-compliance for late sickness notification', () => {
    const result = calculateDay({
      date: '2026-07-01',
      company: 'ApexGlobal',
      profileId: 'comm_log',
      isPartTime: false,
      leaveType: 'sickness',
      sicknessNoticeTime: '10:00', // guidelines say before 09:30
    });

    expect(result.sicknessAlert).toBe(true);
    expect(result.alerts.some(a => a.type === 'red' && a.message.includes('Non-compliance'))).toBe(true);
  });

  test('calculateDay blocks permit requests exceeding 3 hours limit', () => {
    const result = calculateDay({
      date: '2026-07-01',
      company: 'ApexGlobal',
      profileId: 'comm_log',
      isPartTime: false,
      actualEntry: '08:00',
      actualExit: '17:00',
      leaveType: 'none',
      permitWithRecovery: {
        start: '09:00',
        end: '13:00', // 4 hours permit -> exceeds 3 hours limit
        reason: 'Personal reason'
      }
    });

    expect(result.permitBlock).toBe(true);
    expect(result.alerts.some(a => a.type === 'red' && a.message.includes('Safety Block'))).toBe(true);
  });

  test('calculateMonth handles warning thresholds', () => {
    const days = [
      calculateDay({
        date: '2026-07-01',
        company: 'ApexGlobal',
        profileId: 'comm_log',
        isPartTime: false,
        actualEntry: '08:40', // lateness = 40 mins
        actualLunchStart: '12:30',
        actualLunchEnd: '13:30',
        actualExit: '17:00',
        leaveType: 'none',
      }),
      calculateDay({
        date: '2026-07-02',
        company: 'ApexGlobal',
        profileId: 'comm_log',
        isPartTime: false,
        actualEntry: '08:45', // lateness = 45 mins
        actualLunchStart: '12:30',
        actualLunchEnd: '13:30',
        actualExit: '17:00',
        leaveType: 'none',
      }),
      calculateDay({
        date: '2026-07-03',
        company: 'ApexGlobal',
        profileId: 'comm_log',
        isPartTime: false,
        actualEntry: '08:50', // lateness = 50 mins
        actualLunchStart: '12:30',
        actualLunchEnd: '13:30',
        actualExit: '17:00',
        leaveType: 'none',
      }),
      calculateDay({
        date: '2026-07-04',
        company: 'ApexGlobal',
        profileId: 'comm_log',
        isPartTime: false,
        actualEntry: '08:40', // lateness = 40 mins
        actualLunchStart: '12:30',
        actualLunchEnd: '13:30',
        actualExit: '17:00',
        leaveType: 'none',
      })
    ];

    // Total delays is 4, total mins is 175 mins (>120 mins). Warning should trigger Red!
    const monthStats = calculateMonth(days, 20, 'ApexGlobal');
    expect(monthStats.totalLatenessDays).toBe(4);
    expect(monthStats.totalLatenessMinutes).toBe(175);
    expect(monthStats.latenessWarning).toBe('red');
  });

});
