import React, { useState, useEffect } from 'react';
import {
  Building2,
  User,
  Calendar,
  Clock,
  AlertTriangle,
  CheckCircle2,
  X,
  Download,
  Plus,
  Trash2,
  Info,
  FileText,
  Undo2,
  Coffee,
  CalendarDays,
  Sparkles,
  Printer,
  CalendarRange
} from 'lucide-react';
import {
  calculateDay,
  calculateMonth,
  getSeason,
  DailySimulationInput,
  DailySimulationResult,
  CompanyType,
  ProfileId,
  LeaveType,
  ShortAbsence
} from './utils/rulesEngine';

export default function App() {
  // Global settings
  const [company, setCompany] = useState<CompanyType>('ApexGlobal');
  const [profileId, setProfileId] = useState<ProfileId>('comm_log');
  const [isPartTime, setIsPartTime] = useState(false);
  const [partTimeHours, setPartTimeHours] = useState<number>(6);
  const [initialHolidays, setInitialHolidays] = useState(20);

  // Daily input state
  const [date, setDate] = useState('2026-07-06'); // Sample date
  const [leaveType, setLeaveType] = useState<LeaveType>('none');
  const [sicknessNoticeTime, setSicknessNoticeTime] = useState('08:00');
  const [requestDate, setRequestDate] = useState('2026-07-03');

  // Clock in/out inputs
  const [actualEntry, setActualEntry] = useState('08:15');
  const [actualLunchStart, setActualLunchStart] = useState('12:30');
  const [actualLunchEnd, setActualLunchEnd] = useState('13:30');
  const [actualExit, setActualExit] = useState('17:15');

  // Short absences & permits
  const [shortAbsences, setShortAbsences] = useState<ShortAbsence[]>([]);
  const [newAbsenceStart, setNewAbsenceStart] = useState('');
  const [newAbsenceEnd, setNewAbsenceEnd] = useState('');

  const [hasPermit, setHasPermit] = useState(false);
  const [permitStart, setPermitStart] = useState('09:00');
  const [permitEnd, setPermitEnd] = useState('11:00');
  const [permitReason, setPermitReason] = useState('Medical Check');

  // Overtime
  const [overtimeRequested, setOvertimeRequested] = useState(false);
  const [overtimeApproved, setOvertimeApproved] = useState(false);

  // Simulated log list
  const [simulatedDays, setSimulatedDays] = useState<DailySimulationResult[]>([]);

  // Disclaimer accepted
  const [showDisclaimer, setShowDisclaimer] = useState(true);

  // Multi-day generator controls
  const [batchMonth, setBatchMonth] = useState('2026-07');
  const [batchBehavior, setBatchBehavior] = useState<'perfect' | 'mixed_delays'>('perfect');

  // Annex 4 modal states
  const [showAnnex4Modal, setShowAnnex4Modal] = useState(false);
  const [annexEmployeeName, setAnnexEmployeeName] = useState('John Doe');
  const [annexReason, setAnnexReason] = useState('Family exigencies');
  const [annexDate, setAnnexDate] = useState('2026-07-15');
  const [annexHours, setAnnexHours] = useState('1.5');

  // LocalStorage integration
  useEffect(() => {
    const saved = localStorage.getItem('apexglobal_sim_logs');
    if (saved) {
      try {
        setSimulatedDays(JSON.parse(saved));
      } catch (err) {
        console.error('Failed to restore simulation logs', err);
      }
    } else {
      loadSampleScenario();
    }
  }, []);

  const saveToLocalStorage = (logs: DailySimulationResult[]) => {
    localStorage.setItem('apexglobal_sim_logs', JSON.stringify(logs));
  };

  // Load sample scenario to show off the rules instantly
  const loadSampleScenario = () => {
    const samples: DailySimulationInput[] = [
      {
        date: '2026-07-01',
        company: 'ApexGlobal',
        profileId: 'comm_log',
        isPartTime: false,
        actualEntry: '08:00',
        actualLunchStart: '12:30',
        actualLunchEnd: '13:30',
        actualExit: '17:00',
        leaveType: 'none',
        overtimeRequested: false,
      },
      {
        date: '2026-07-02',
        company: 'ApexGlobal',
        profileId: 'comm_log',
        isPartTime: false,
        actualEntry: '08:45', // Lateness (15 mins past 08:30 margin limit -> lateness is calculated from 08:00 base entry = 45 mins debt)
        actualLunchStart: '12:30',
        actualLunchEnd: '13:30',
        actualExit: '17:45', // Fully recovered same day!
        leaveType: 'none',
        overtimeRequested: false,
      },
      {
        // Early Entry Red Alert
        date: '2026-07-03',
        company: 'ApexGlobal',
        profileId: 'comm_log',
        isPartTime: false,
        actualEntry: '07:45', // Entry before 08:00
        actualLunchStart: '12:30',
        actualLunchEnd: '13:30',
        actualExit: '17:00',
        leaveType: 'none',
        overtimeRequested: false,
      },
      {
        // Holiday with compliant notice
        date: '2026-07-06',
        company: 'ApexGlobal',
        profileId: 'comm_log',
        isPartTime: false,
        leaveType: 'holiday',
        requestDate: '2026-07-01', // 5 days notice -> Compliant
      },
      {
        // Sickness post 09:30 guideline
        date: '2026-07-07',
        company: 'ApexGlobal',
        profileId: 'comm_log',
        isPartTime: false,
        leaveType: 'sickness',
        sicknessNoticeTime: '10:15', // Post 09:30 -> Red alert!
      },
      {
        // Overtime approved for Operator/Clerk
        date: '2026-07-08',
        company: 'ApexGlobal',
        profileId: 'comm_log',
        isPartTime: false,
        actualEntry: '08:00',
        actualLunchStart: '12:30',
        actualLunchEnd: '13:30',
        actualExit: '19:00', // 2 hours overtime
        leaveType: 'none',
        overtimeRequested: true,
        overtimeApproved: true,
      },
      {
        // BioRefine Exemption day
        date: '2026-07-09',
        company: 'BioRefine',
        profileId: 'comm_log',
        isPartTime: false,
        actualEntry: '09:30', // Very late entry, but no lateness rules apply!
        actualLunchStart: '12:30',
        actualLunchEnd: '13:30',
        actualExit: '16:00',
        leaveType: 'none',
      }
    ];

    const results = samples.map(s => calculateDay(s));
    setSimulatedDays(results);
    saveToLocalStorage(results);
  };

  // Handle adding a daily simulation
  const handleAddDay = (e: React.FormEvent) => {
    e.preventDefault();

    const input: DailySimulationInput = {
      date,
      company,
      profileId,
      isPartTime,
      partTimeHours: isPartTime ? partTimeHours : undefined,
      leaveType,
      sicknessNoticeTime: leaveType === 'sickness' ? sicknessNoticeTime : undefined,
      requestDate: (leaveType === 'holiday' || leaveType === 'law104') ? requestDate : undefined,
      overtimeRequested,
      overtimeApproved: overtimeRequested ? overtimeApproved : undefined,
    };

    if (leaveType === 'none') {
      input.actualEntry = actualEntry;
      input.actualExit = actualExit;
      if (profileId !== 'energycorp1_shift1' && profileId !== 'energycorp1_shift2' && profileId !== 'apexglobal1_shift1' && profileId !== 'apexglobal1_shift2' && !(profileId === 'apexglobal2' && getDayOfWeek(date) === 5)) {
        input.actualLunchStart = actualLunchStart;
        input.actualLunchEnd = actualLunchEnd;
      }
      if (shortAbsences.length > 0) {
        input.shortAbsences = shortAbsences;
      }
      if (hasPermit) {
        input.permitWithRecovery = {
          start: permitStart,
          end: permitEnd,
          reason: permitReason
        };
      }
    }

    const result = calculateDay(input);

    // Prevent duplicates on same date for clean logging
    setSimulatedDays(prev => {
      const filtered = prev.filter(d => d.date !== date);
      const updated = [...filtered, result].sort((a, b) => a.date.localeCompare(b.date));
      saveToLocalStorage(updated);
      return updated;
    });
  };

  // Multi-day batch generator
  const handleBatchGenerate = () => {
    const [yearStr, monthStr] = batchMonth.split('-');
    const year = parseInt(yearStr);
    const month = parseInt(monthStr) - 1; // 0-indexed

    const endDate = new Date(year, month + 1, 0); // last day of month

    const generatedResults: DailySimulationResult[] = [];

    for (let day = 1; day <= endDate.getDate(); day++) {
      const current = new Date(year, month, day);
      const currentDayOfWeek = current.getDay();

      // Skip Sundays
      if (currentDayOfWeek === 0) continue;

      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

      // 10% chance of being on leave / SW (only on weekdays)
      if (currentDayOfWeek !== 6 && Math.random() < 0.12) {
        const leaveTypes: LeaveType[] = ['holiday', 'smart_working', 'sickness'];
        const chosenLeave = leaveTypes[Math.floor(Math.random() * leaveTypes.length)];

        const leaveInput: DailySimulationInput = {
          date: dateStr,
          company,
          profileId,
          isPartTime,
          partTimeHours: isPartTime ? partTimeHours : undefined,
          leaveType: chosenLeave,
          requestDate: chosenLeave === 'holiday' ? `${year}-${String(month + 1).padStart(2, '0')}-${String(Math.max(1, day - 5)).padStart(2, '0')}` : undefined,
          sicknessNoticeTime: chosenLeave === 'sickness' ? '08:15' : undefined
        };

        generatedResults.push(calculateDay(leaveInput));
        continue;
      }

      // Default perfectly compliant schedules
      let entry = '08:00';
      let exit = '17:00';
      let lStart = '12:30';
      let lEnd = '13:30';

      if (profileId === 'apexglobal2') {
        entry = '08:30';
        exit = currentDayOfWeek === 5 ? '14:03' : '17:18';
        lStart = '12:30';
        lEnd = '13:15';
      } else if (profileId === 'apexglobal1_shift1') {
        entry = '06:00';
        exit = '14:00';
      } else if (profileId === 'apexglobal1_shift2') {
        entry = '14:00';
        exit = '22:00';
      }

      // Add behavior variations
      if (batchBehavior === 'mixed_delays') {
        const rand = Math.random();
        if (rand < 0.15) {
          // Lateness (e.g. entry is 08:45)
          if (profileId === 'comm_log') {
            entry = '08:45';
          } else if (profileId === 'apexglobal2') {
            entry = '09:15';
          } else if (profileId === 'apexglobal1_daily') {
            entry = '08:00';
          }
        } else if (rand < 0.25) {
          // Early exit / recovery needed
          exit = '16:15';
        }
      }

      const standardInput: DailySimulationInput = {
        date: dateStr,
        company,
        profileId,
        isPartTime,
        partTimeHours: isPartTime ? partTimeHours : undefined,
        leaveType: 'none',
        actualEntry: entry,
        actualExit: exit,
        actualLunchStart: lStart,
        actualLunchEnd: lEnd
      };

      generatedResults.push(calculateDay(standardInput));
    }

    setSimulatedDays(prev => {
      // Merge and overwrite matching dates
      const datesToOverwrite = new Set(generatedResults.map(r => r.date));
      const filtered = prev.filter(d => !datesToOverwrite.has(d.date));
      const updated = [...filtered, ...generatedResults].sort((a, b) => a.date.localeCompare(b.date));
      saveToLocalStorage(updated);
      return updated;
    });
  };

  // Add a short absence
  const handleAddShortAbsence = () => {
    if (newAbsenceStart && newAbsenceEnd) {
      setShortAbsences(prev => [...prev, { start: newAbsenceStart, end: newAbsenceEnd }]);
      setNewAbsenceStart('');
      setNewAbsenceEnd('');
    }
  };

  // Delete short absence
  const handleDeleteShortAbsence = (index: number) => {
    setShortAbsences(prev => prev.filter((_, i) => i !== index));
  };

  // Clear simulated data
  const handleClear = () => {
    setSimulatedDays([]);
    localStorage.removeItem('apexglobal_sim_logs');
  };

  // Monthly stats
  const monthlyStats = calculateMonth(simulatedDays, initialHolidays, company);

  // Count active holidays used
  const holidaysUsed = simulatedDays.filter(d => d.statusMessage.includes('Holiday')).length;
  const netHolidaysRemaining = initialHolidays - holidaysUsed;

  // Export to CSV
  const handleExportCSV = () => {
    if (simulatedDays.length === 0) return;
    const headers = ['Date', 'Theoretical Hours', 'Worked Hours', 'Balance Hours', 'Lateness Mins', 'Meal Vouchers', 'Overtime Hours', 'Details'];
    const rows = simulatedDays.map(d => [
      d.date,
      d.theoreticalHours.toFixed(2),
      d.workedHours.toFixed(2),
      d.balanceHours.toFixed(2),
      d.latenessMinutes,
      d.mealVouchersEarned,
      d.overtimeHours.toFixed(2),
      d.statusMessage.replace(/,/g, ';')
    ]);

    const csvContent = "data:text/csv;charset=utf-8,"
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `ApexGlobal_Simulation_Report_${company}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Mock Print/PDF
  const handlePrint = () => {
    window.print();
  };

  const getDayOfWeek = (dateStr: string): number => {
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? 1 : d.getDay();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">

      {/* Header */}
      <header className="bg-gradient-to-r from-energycorp-800 to-energycorp-900 text-white shadow-md print:bg-white print:text-black">
        <div className="max-w-7xl mx-auto px-4 py-5 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-white/10 rounded-lg">
              <Building2 className="h-8 w-8 text-energycorp-300" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight flex items-center">
                ApexGlobal <span className="text-energycorp-400 ml-1.5 font-normal text-sm bg-white/10 px-2 py-0.5 rounded-full font-sans">Simulator</span>
              </h1>
              <p className="text-xs text-energycorp-200">Attendance, Hours, Flexibility & Meal Vouchers Management Dashboard</p>
            </div>
          </div>

          <div className="mt-4 md:mt-0 flex items-center space-x-2">
            <span className="text-xs text-energycorp-300">Supporting subsidiary:</span>
            <span className="bg-energycorp-700/50 border border-energycorp-600/50 text-white font-bold text-xs px-3 py-1 rounded-full">
              BioRefine S.r.l.
            </span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 w-full space-y-6">

        {/* Disclaimer Alert */}
        {showDisclaimer && (
          <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-lg shadow-sm flex justify-between items-start print:hidden">
            <div className="flex space-x-3">
              <Info className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-amber-800">Educational & Orientation Tool Disclaimer</h3>
                <p className="text-xs text-amber-700 mt-1">
                  The simulator is for informational and educational purposes only. It does not replace official attendance systems or official paper/authorization forms (e.g., Annex 4).
                </p>
              </div>
            </div>
            <button onClick={() => setShowDisclaimer(false)} className="text-amber-500 hover:text-amber-800">
              <X className="h-5 w-5" />
            </button>
          </div>
        )}

        {/* Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-100">
          <div className="flex items-center space-x-2">
            <Sparkles className="h-5 w-5 text-energycorp-500" />
            <span className="font-bold text-sm text-slate-700">Quick Simulation Sandbox Center:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={loadSampleScenario}
              className="bg-energycorp-100 text-energycorp-800 hover:bg-energycorp-200 text-xs font-bold px-3 py-2 rounded-lg transition-colors flex items-center gap-1"
            >
              <Undo2 className="h-3.5 w-3.5" /> Reload Default Sandbox Scenario
            </button>
            <button
              onClick={handleClear}
              className="bg-red-50 text-red-600 hover:bg-red-100 text-xs font-bold px-3 py-2 rounded-lg transition-colors flex items-center gap-1"
            >
              <Trash2 className="h-3.5 w-3.5" /> Clear All Simulation Logs
            </button>
          </div>
        </div>

        {/* Two-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Left Column: Form Simulator */}
          <div className="lg:col-span-5 space-y-6">

            {/* Profiling and Global Settings Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="bg-slate-100 px-6 py-4 border-b border-slate-200 flex items-center space-x-2">
                <User className="h-5 w-5 text-slate-600" />
                <h2 className="text-base font-bold text-slate-800">1. Profiling & Configuration</h2>
              </div>
              <div className="p-6 space-y-4">

                {/* Company Select */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Employment Company</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setCompany('ApexGlobal')}
                      className={`py-2 px-3 text-xs font-bold rounded-lg border transition-all ${
                        company === 'ApexGlobal' || company === 'EnergyCorp'
                          ? 'bg-energycorp-600 text-white border-energycorp-600 shadow-sm'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      ApexGlobal S.p.A.
                    </button>
                    <button
                      type="button"
                      onClick={() => setCompany('BioRefine')}
                      className={`py-2 px-3 text-xs font-bold rounded-lg border transition-all ${
                        company === 'BioRefine' || company === 'EcoFuel'
                          ? 'bg-energycorp-600 text-white border-energycorp-600 shadow-sm'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      BioRefine S.r.l.
                    </button>
                  </div>
                  {(company === 'BioRefine' || company === 'EcoFuel') && (
                    <p className="text-[11px] text-amber-600 font-medium mt-1">
                      ⚠️ BioRefine employees are exempt from standard flexibility & lateness rules.
                    </p>
                  )}
                </div>

                {/* Employee Profile */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Shift / Profile Assigned</label>
                  <select
                    value={profileId}
                    onChange={(e) => setProfileId(e.target.value as ProfileId)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-lg py-2 px-3 text-xs font-medium focus:ring-1 focus:ring-energycorp-500 focus:border-energycorp-500"
                  >
                    <option value="comm_log">Commercial & Logistics Office</option>
                    <option value="apexglobal2">ApexGlobal 2 – Management Offices</option>
                    <option value="apexglobal1_daily">ApexGlobal 1 – Plant/Sales Admin Daily</option>
                    <option value="apexglobal1_shift1">ApexGlobal 1 – Shift 1 (06:00 - 14:00/12:33)</option>
                    <option value="apexglobal1_shift2">ApexGlobal 1 – Shift 2 (14:00/14:30 - 22:00/21:03)</option>
                    <option value="executive">Executive Profile (Exempt from Clock-In)</option>
                  </select>
                </div>

                {/* Contract & Part-Time details */}
                <div className="pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-600">Part-Time Contract Override</label>
                    <input
                      type="checkbox"
                      checked={isPartTime}
                      onChange={(e) => setIsPartTime(e.target.checked)}
                      className="h-4 w-4 text-energycorp-600 border-slate-300 rounded focus:ring-energycorp-500"
                    />
                  </div>
                  {isPartTime && (
                    <div className="mt-2.5 bg-slate-50 p-2.5 rounded-lg border border-slate-150">
                      <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Agreed Daily Work Hours</label>
                      <input
                        type="number"
                        step="0.5"
                        min="1"
                        max="8"
                        value={partTimeHours}
                        onChange={(e) => setPartTimeHours(parseFloat(e.target.value) || 4)}
                        className="w-full bg-white border border-slate-200 text-slate-700 rounded py-1 px-2 text-xs font-bold focus:ring-1 focus:ring-energycorp-500 focus:border-energycorp-500"
                      />
                    </div>
                  )}
                </div>

                {/* Holiday allocation */}
                <div className="pt-2 border-t border-slate-100 flex justify-between items-center">
                  <label className="text-xs font-bold text-slate-600">Starting Holiday Balance (Days)</label>
                  <input
                    type="number"
                    min="0"
                    max="40"
                    value={initialHolidays}
                    onChange={(e) => setInitialHolidays(parseInt(e.target.value) || 20)}
                    className="w-16 bg-slate-50 border border-slate-200 text-center text-slate-700 rounded py-1 px-2 text-xs font-bold focus:ring-1"
                  />
                </div>

              </div>
            </div>

            {/* Daily Simulation Input Form */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="bg-slate-100 px-6 py-4 border-b border-slate-200 flex items-center space-x-2">
                <Clock className="h-5 w-5 text-slate-600" />
                <h2 className="text-base font-bold text-slate-800">2. Simulate Attendance Day</h2>
              </div>
              <form onSubmit={handleAddDay} className="p-6 space-y-4">

                {/* Date Input */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Date</label>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-lg py-1.5 px-3 text-xs font-bold focus:ring-1"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Season</label>
                    <div className="bg-slate-100 text-slate-700 font-bold text-xs py-2 px-3 rounded-lg text-center border border-slate-200 uppercase">
                      {getSeason(date)} Period
                    </div>
                  </div>
                </div>

                {/* Leave / Absence Status */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Leave or Absence Mode</label>
                  <select
                    value={leaveType}
                    onChange={(e) => setLeaveType(e.target.value as LeaveType)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-lg py-2 px-3 text-xs font-bold"
                  >
                    <option value="none">None (Standard Clock-In Day)</option>
                    <option value="smart_working">Smart Working Day</option>
                    <option value="business_trip">Business Trip Day</option>
                    <option value="sickness">Sickness Leave</option>
                    <option value="holiday">Holiday / Personal Leave</option>
                    <option value="law104">Law 104/92 Authorized Leave</option>
                  </select>
                </div>

                {/* Leave Specific Fields */}
                {leaveType === 'sickness' && (
                  <div className="bg-red-50/50 p-3 rounded-lg border border-red-200/50 space-y-2">
                    <label className="block text-xs font-bold text-red-800">Sickness Notification Call Time</label>
                    <input
                      type="time"
                      value={sicknessNoticeTime}
                      onChange={(e) => setSicknessNoticeTime(e.target.value)}
                      className="w-full bg-white border border-red-200 text-slate-700 rounded-lg py-1 px-3 text-xs font-bold"
                    />
                    <p className="text-[10px] text-red-700">Guidelines: Non-compliance alert triggers if submitted after 09:30.</p>
                  </div>
                )}

                {(leaveType === 'holiday' || leaveType === 'law104') && (
                  <div className="bg-amber-50/50 p-3 rounded-lg border border-amber-200/50 space-y-2">
                    <label className="block text-xs font-bold text-amber-800">Submission / Request Date</label>
                    <input
                      type="date"
                      value={requestDate}
                      onChange={(e) => setRequestDate(e.target.value)}
                      className="w-full bg-white border border-amber-200 text-slate-700 rounded-lg py-1 px-3 text-xs font-bold"
                    />
                    <p className="text-[10px] text-amber-700">Guidelines: Compliant notice requires at least 3 days advance notice.</p>
                  </div>
                )}

                {/* Clock-In inputs (only if leaveType === 'none') */}
                {leaveType === 'none' && profileId !== 'executive' && (
                  <div className="space-y-4 pt-3 border-t border-slate-100">

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Morning Entry</label>
                        <input
                          type="time"
                          value={actualEntry}
                          onChange={(e) => setActualEntry(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-lg py-1 px-3 text-xs font-bold focus:ring-1"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Evening Exit</label>
                        <input
                          type="time"
                          value={actualExit}
                          onChange={(e) => setActualExit(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-lg py-1 px-3 text-xs font-bold focus:ring-1"
                        />
                      </div>
                    </div>

                    {/* Lunch Break (only if has lunch break) */}
                    {profileId !== 'energycorp1_shift1' && profileId !== 'energycorp1_shift2' && profileId !== 'apexglobal1_shift1' && profileId !== 'apexglobal1_shift2' && !(profileId === 'apexglobal2' && getDayOfWeek(date) === 5) && (
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Lunch Start</label>
                          <input
                            type="time"
                            value={actualLunchStart}
                            onChange={(e) => setActualLunchStart(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-lg py-1 px-3 text-xs font-bold focus:ring-1"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Lunch End</label>
                          <input
                            type="time"
                            value={actualLunchEnd}
                            onChange={(e) => setActualLunchEnd(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-lg py-1 px-3 text-xs font-bold focus:ring-1"
                          />
                        </div>
                      </div>
                    )}

                    {/* Short Absences Checklist */}
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-200/60 space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Short Absences / Brief Departures</label>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="time"
                          value={newAbsenceStart}
                          onChange={(e) => setNewAbsenceStart(e.target.value)}
                          className="bg-white border border-slate-200 rounded text-xs p-1 flex-1"
                          placeholder="Start"
                        />
                        <input
                          type="time"
                          value={newAbsenceEnd}
                          onChange={(e) => setNewAbsenceEnd(e.target.value)}
                          className="bg-white border border-slate-200 rounded text-xs p-1 flex-1"
                          placeholder="End"
                        />
                        <button
                          type="button"
                          onClick={handleAddShortAbsence}
                          className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold px-3 text-xs rounded transition-colors"
                        >
                          Add
                        </button>
                      </div>
                      {shortAbsences.length > 0 && (
                        <div className="space-y-1 pt-1.5 border-t border-slate-200">
                          {shortAbsences.map((ab, i) => (
                            <div key={i} className="flex justify-between items-center text-[11px] bg-white p-1 rounded border border-slate-150">
                              <span className="font-medium text-slate-600">Departure: {ab.start} → {ab.end}</span>
                              <button
                                type="button"
                                onClick={() => handleDeleteShortAbsence(i)}
                                className="text-red-500 hover:text-red-700"
                              >
                                Remove
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Permit with Recovery Form */}
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-200/60 space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Simulate Permit with Recovery</label>
                        <input
                          type="checkbox"
                          checked={hasPermit}
                          onChange={(e) => setHasPermit(e.target.checked)}
                          className="h-4 w-4 text-energycorp-600"
                        />
                      </div>
                      {hasPermit && (
                        <div className="space-y-2 pt-1 border-t border-slate-200">
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <span className="text-[10px] font-bold text-slate-500 uppercase">Start</span>
                              <input
                                type="time"
                                value={permitStart}
                                onChange={(e) => setPermitStart(e.target.value)}
                                className="w-full bg-white border border-slate-200 rounded text-xs p-1"
                              />
                            </div>
                            <div>
                              <span className="text-[10px] font-bold text-slate-500 uppercase">End</span>
                              <input
                                type="time"
                                value={permitEnd}
                                onChange={(e) => setPermitEnd(e.target.value)}
                                className="w-full bg-white border border-slate-200 rounded text-xs p-1"
                              />
                            </div>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-slate-500 uppercase block mb-0.5">Reason</span>
                            <input
                              type="text"
                              value={permitReason}
                              onChange={(e) => setPermitReason(e.target.value)}
                              className="w-full bg-white border border-slate-200 rounded text-xs p-1 text-slate-700"
                              placeholder="e.g. Doctor appointment"
                            />
                          </div>
                          <p className="text-[9px] text-slate-500 font-medium">Daily Limit constraint: Must not exceed 3 hours (180 mins) or it blocks the simulation.</p>
                        </div>
                      )}
                    </div>

                    {/* Overtime Request */}
                    {profileId !== 'apexglobal2' && profileId !== 'energycorp2' && (
                      <div className="bg-energycorp-50/50 p-3 rounded-lg border border-energycorp-100 space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-700">Simulate Overtime Request</span>
                          <input
                            type="checkbox"
                            checked={overtimeRequested}
                            onChange={(e) => setOvertimeRequested(e.target.checked)}
                            className="h-4 w-4 text-energycorp-600 focus:ring-energycorp-500 border-slate-300 rounded"
                          />
                        </div>
                        {overtimeRequested && (
                          <div className="flex items-center space-x-2 pt-1 border-t border-energycorp-100">
                            <input
                              type="checkbox"
                              checked={overtimeApproved}
                              onChange={(e) => setOvertimeApproved(e.target.checked)}
                              id="ot_app"
                              className="h-3.5 w-3.5 text-energycorp-600 focus:ring-energycorp-500 border-slate-300 rounded"
                            />
                            <label htmlFor="ot_app" className="text-[11px] font-medium text-slate-600">
                              Superior Hierarchical Approval (Required for payment calculations)
                            </label>
                          </div>
                        )}
                      </div>
                    )}

                  </div>
                )}

                {/* Submit button */}
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-energycorp-600 to-energycorp-700 hover:from-energycorp-700 hover:to-energycorp-800 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-all shadow-md flex items-center justify-center gap-2"
                >
                  <Plus className="h-4 w-4" /> Add Daily Record to Simulation Log
                </button>

              </form>
            </div>

            {/* Quick Multi-Day Month Generator */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="bg-slate-100 px-6 py-4 border-b border-slate-200 flex items-center space-x-2">
                <CalendarRange className="h-5 w-5 text-slate-600" />
                <h2 className="text-base font-bold text-slate-800">Batch Multi-Day Generator</h2>
              </div>
              <div className="p-6 space-y-4">
                <p className="text-xs text-slate-500 leading-relaxed">
                  Quickly generate an entire month of simulated clock-ins to test compliance profiles and watch the cumulative limits automatically trigger warning states.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Target Month</label>
                    <input
                      type="month"
                      value={batchMonth}
                      onChange={(e) => setBatchMonth(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-lg py-1 px-2.5 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Simulation Behavior</label>
                    <select
                      value={batchBehavior}
                      onChange={(e) => setBatchBehavior(e.target.value as 'perfect' | 'mixed_delays')}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-lg py-1.5 px-2 text-xs font-medium"
                    >
                      <option value="perfect">Perfect Compliance</option>
                      <option value="mixed_delays">Mixed delays & recovery debts</option>
                    </select>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleBatchGenerate}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <Calendar className="h-4 w-4" /> Populate Entire Month Logs
                </button>
              </div>
            </div>

          </div>

          {/* Right Column: Dashboard & Interactive Table */}
          <div className="lg:col-span-7 space-y-6">

            {/* Monthly Summary Statistics Cards */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <h2 className="text-base font-extrabold text-slate-800 mb-4 flex items-center justify-between">
                <span>Monthly Overview KPI Dashboard</span>
                <span className="text-xs font-semibold text-energycorp-600 bg-energycorp-50 px-2.5 py-1 rounded-full border border-energycorp-100 uppercase tracking-wider">
                  {company} rules
                </span>
              </h2>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

                {/* Worked hours progress */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/50">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-medium uppercase tracking-wider mb-1">
                    <span>Hours Balance</span>
                    <Clock className="h-4 w-4 text-slate-400" />
                  </div>
                  <div className="flex items-baseline space-x-1.5">
                    <span className={`text-xl font-black ${monthlyStats.netBalanceHours >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                      {monthlyStats.netBalanceHours >= 0 ? '+' : ''}{monthlyStats.netBalanceHours.toFixed(2)}h
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Worked: {monthlyStats.totalWorkedHours.toFixed(1)}h / Theoretical: {monthlyStats.totalTheoreticalHours.toFixed(1)}h
                  </p>
                </div>

                {/* Meal Vouchers */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/50">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-medium uppercase tracking-wider mb-1">
                    <span>Meal Vouchers</span>
                    <Coffee className="h-4 w-4 text-slate-400" />
                  </div>
                  <span className="text-xl font-black text-slate-800">
                    {monthlyStats.totalMealVouchers} / {monthlyStats.daysSimulated}
                  </span>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Vouchers earned for compliant days.
                  </p>
                </div>

                {/* Lateness Warnings */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/50">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-medium uppercase tracking-wider mb-1">
                    <span>Delays & Lateness</span>
                    {monthlyStats.latenessWarning === 'red' && <AlertTriangle className="h-4 w-4 text-red-500 animate-pulse" />}
                    {monthlyStats.latenessWarning === 'yellow' && <AlertTriangle className="h-4 w-4 text-amber-500" />}
                    {monthlyStats.latenessWarning === 'none' && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                  </div>
                  <span className={`text-xl font-black ${
                    monthlyStats.latenessWarning === 'red' ? 'text-red-600' :
                    monthlyStats.latenessWarning === 'yellow' ? 'text-amber-600' : 'text-slate-800'
                  }`}>
                    {monthlyStats.totalLatenessDays} Days
                  </span>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Total: {monthlyStats.totalLatenessMinutes} mins of delay.
                  </p>
                </div>

                {/* Holidays remaining */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/50">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-medium uppercase tracking-wider mb-1">
                    <span>Holidays Balance</span>
                    <CalendarDays className="h-4 w-4 text-slate-400" />
                  </div>
                  <span className="text-xl font-black text-slate-800">
                    {netHolidaysRemaining} Days
                  </span>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Initial: {initialHolidays} | Simulated used: {holidaysUsed}
                  </p>
                </div>

              </div>

              {/* Advanced warning details */}
              {monthlyStats.latenessWarning === 'red' && (
                <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-xl text-xs mt-4 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-extrabold text-sm block mb-1">Urgent HR Compliance Warning</span>
                      Cumulative monthly lateness exceeds critical limits (exceeding 3 delays or 2 total hours). The HR Department and Functional Supervisors will be alerted. Please fill out the official **Annex 4** immediately.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAnnexHours(((monthlyStats.totalLatenessMinutes) / 60).toFixed(1));
                      setShowAnnex4Modal(true);
                    }}
                    className="bg-red-600 hover:bg-red-700 text-white font-extrabold py-2 px-4 rounded-lg flex items-center justify-center gap-1.5 transition-all text-xs"
                  >
                    <FileText className="h-4 w-4" /> Generate and Preview official Annex 4 Form
                  </button>
                </div>
              )}

              {monthlyStats.latenessWarning === 'yellow' && (
                <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl text-xs mt-4 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-extrabold text-sm block mb-1">Lateness Warning Status</span>
                      Cumulative delay registered. Make sure all remaining debt hours are recovered by extending worked hours during the calendar month.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAnnexHours(((monthlyStats.totalLatenessMinutes) / 60).toFixed(1));
                      setShowAnnex4Modal(true);
                    }}
                    className="bg-amber-600 hover:bg-amber-700 text-white font-extrabold py-1.5 px-3 rounded-lg flex items-center gap-1 transition-all text-[11px]"
                  >
                    <FileText className="h-3.5 w-3.5" /> Complete Pre-emptive Annex 4 Form
                  </button>
                </div>
              )}
            </div>

            {/* Simulated Days Table Logs */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="bg-slate-100 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <FileText className="h-5 w-5 text-slate-600" />
                  <h2 className="text-base font-bold text-slate-800">3. Simulated Records Audit Log ({simulatedDays.length} days)</h2>
                </div>
                <div className="flex space-x-2 print:hidden">
                  <button
                    onClick={handleExportCSV}
                    disabled={simulatedDays.length === 0}
                    className="bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 text-xs font-bold py-1.5 px-3 rounded-lg transition-colors flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Download className="h-3.5 w-3.5 text-slate-500" /> Export CSV
                  </button>
                  <button
                    onClick={handlePrint}
                    disabled={simulatedDays.length === 0}
                    className="bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 text-xs font-bold py-1.5 px-3 rounded-lg transition-colors flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <FileText className="h-3.5 w-3.5 text-slate-500" /> Print Summary
                  </button>
                </div>
              </div>

              {simulatedDays.length === 0 ? (
                <div className="p-12 text-center text-slate-400">
                  <Clock className="h-10 w-10 mx-auto text-slate-300 mb-3" />
                  <p className="text-sm">No simulated data yet. Start by filling the form on the left or click "Reload Default Sandbox Scenario" to explore.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-150">
                        <th className="py-3 px-4">Date & Status</th>
                        <th className="py-3 px-4">Type</th>
                        <th className="py-3 px-4 text-center">Theoretical</th>
                        <th className="py-3 px-4 text-center">Worked</th>
                        <th className="py-3 px-4 text-center">Balance</th>
                        <th className="py-3 px-4 text-center">Lateness</th>
                        <th className="py-3 px-4 text-center">Meal Voucher</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {simulatedDays.map((d, index) => {
                        const isEven = index % 2 === 0;
                        const hasAlerts = d.alerts.some(a => a.type === 'red' || a.type === 'yellow');

                        return (
                          <React.Fragment key={d.date}>
                            <tr className={`${isEven ? 'bg-white' : 'bg-slate-50/40'} hover:bg-slate-50 transition-colors`}>
                              <td className="py-3 px-4 font-bold text-slate-700">
                                <div className="flex items-center space-x-1.5">
                                  <span>{d.date}</span>
                                  {hasAlerts && <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0" />}
                                </div>
                              </td>
                              <td className="py-3 px-4 font-medium text-slate-600 capitalize">
                                {d.statusMessage.toLowerCase().includes('sick') ? 'Sickness'
                                 : d.statusMessage.toLowerCase().includes('holiday') ? 'Holiday'
                                 : d.statusMessage.toLowerCase().includes('smart') ? 'SmartWork'
                                 : d.statusMessage.toLowerCase().includes('trip') ? 'BusinessTrip'
                                 : d.statusMessage.toLowerCase().includes('104') ? 'Law 104'
                                 : 'Standard'}
                              </td>
                              <td className="py-3 px-4 text-center font-semibold text-slate-600">{d.theoreticalHours.toFixed(2)}h</td>
                              <td className="py-3 px-4 text-center font-semibold text-slate-600">{d.workedHours.toFixed(2)}h</td>
                              <td className={`py-3 px-4 text-center font-bold ${
                                d.balanceHours > 0 ? 'text-emerald-600' : d.balanceHours < 0 ? 'text-red-600' : 'text-slate-600'
                              }`}>
                                {d.balanceHours > 0 ? '+' : ''}{d.balanceHours.toFixed(2)}h
                              </td>
                              <td className={`py-3 px-4 text-center font-bold ${d.latenessMinutes > 0 ? 'text-amber-600 font-extrabold' : 'text-slate-400'}`}>
                                {d.latenessMinutes > 0 ? `${d.latenessMinutes} mins` : '-'}
                              </td>
                              <td className="py-3 px-4 text-center">
                                {d.mealVouchersEarned > 0 ? (
                                  <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold px-2 py-0.5 rounded-full text-[10px]">
                                    Compliant
                                  </span>
                                ) : (
                                  <span className="bg-slate-100 text-slate-500 font-bold px-2 py-0.5 rounded-full text-[10px]">
                                    No
                                  </span>
                                )}
                              </td>
                              <td className="py-3 px-4 text-right print:hidden">
                                <button
                                  onClick={() => {
                                    const updated = simulatedDays.filter(item => item.date !== d.date);
                                    setSimulatedDays(updated);
                                    saveToLocalStorage(updated);
                                  }}
                                  className="text-slate-400 hover:text-red-600 transition-colors"
                                >
                                  <X className="h-4 w-4" />
                                </button>
                              </td>
                            </tr>

                            {/* Detailed Alerts Rows for this day */}
                            {d.alerts.length > 0 && (
                              <tr className={`${isEven ? 'bg-white' : 'bg-slate-50/40'}`}>
                                <td colSpan={8} className="py-1 px-4 border-t-0 pb-3">
                                  <div className="space-y-1.5 bg-slate-50/80 p-2.5 rounded-lg border border-slate-150">
                                    {d.alerts.map((al, ai) => (
                                      <div key={ai} className="flex items-start gap-1.5 text-[11px] font-medium leading-normal">
                                        {al.type === 'red' && <div className="h-2 w-2 rounded-full bg-red-500 shrink-0 mt-1" />}
                                        {al.type === 'yellow' && <div className="h-2 w-2 rounded-full bg-amber-500 shrink-0 mt-1" />}
                                        {al.type === 'info' && <div className="h-2 w-2 rounded-full bg-blue-500 shrink-0 mt-1" />}
                                        {al.type === 'success' && <div className="h-2 w-2 rounded-full bg-emerald-500 shrink-0 mt-1" />}
                                        <span className={`
                                          ${al.type === 'red' ? 'text-red-700 font-semibold' : ''}
                                          ${al.type === 'yellow' ? 'text-amber-700' : ''}
                                          ${al.type === 'info' ? 'text-slate-600' : ''}
                                          ${al.type === 'success' ? 'text-emerald-700' : ''}
                                        `}>
                                          {al.message}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Quick Informational Annex Guide */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-4">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <FileText className="h-4 w-4 text-energycorp-600" />
                <span>Quick reference card: Rules & Annex 4 Requirements</span>
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                If the month closes with a net negative hour balance (deficit) that has not been recovered, the HR Department will apply a deduction from the remaining holiday balance or directly from the next payslip. Please ensure all authorizations (Annex 4) are completed and signed.
              </p>
            </div>

          </div>

        </div>

      </main>

      {/* Annex 4 Interactive Document Modal */}
      {showAnnex4Modal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto print:fixed print:inset-0 print:bg-white print:z-50 print:p-0">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden print:shadow-none print:border-none print:max-h-none print:w-full">

            {/* Modal Header */}
            <div className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center print:hidden">
              <div className="flex items-center space-x-2">
                <FileText className="h-5 w-5 text-energycorp-400" />
                <h3 className="text-sm font-bold tracking-tight">Annex 4 - Leave & Recovery Authorization</h3>
              </div>
              <button
                onClick={() => setShowAnnex4Modal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Document body / printable content */}
            <div className="p-8 space-y-6 overflow-y-auto flex-1 print:p-0">

              {/* Header Box */}
              <div className="border-b-2 border-slate-900 pb-4 flex justify-between items-start">
                <div>
                  <h4 className="text-base font-black uppercase text-slate-900">ApexGlobal S.p.A.</h4>
                  <p className="text-[10px] text-slate-500 font-semibold tracking-wider">PERSONNEL MANAGEMENT PROCEDURE - ANNEX 4</p>
                </div>
                <span className="border border-slate-300 text-[10px] font-bold px-3 py-1 bg-slate-50 rounded">FORM-HR-004-REV0</span>
              </div>

              {/* Document Title */}
              <div className="text-center">
                <h2 className="text-lg font-black tracking-tight text-slate-900 uppercase">Hours Debt Recovery Authorization Request</h2>
                <p className="text-xs text-slate-500 mt-1">Pursuant to Section 5 guidelines regarding lateness, delays, and permit balances.</p>
              </div>

              {/* Form Input fields - visible and editable in modal, neatly styled */}
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 print:bg-white print:border-slate-300 print:grid-cols-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5 print:text-slate-700">Employee Full Name</label>
                  <input
                    type="text"
                    value={annexEmployeeName}
                    onChange={(e) => setAnnexEmployeeName(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-slate-800 rounded px-2.5 py-1 text-xs font-bold focus:ring-1 focus:ring-energycorp-500 print:border-none print:p-0 print:font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5 print:text-slate-700">Authorization / Target Date</label>
                  <input
                    type="date"
                    value={annexDate}
                    onChange={(e) => setAnnexDate(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-slate-800 rounded px-2.5 py-1 text-xs font-bold focus:ring-1 focus:ring-energycorp-500 print:border-none print:p-0"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5 print:text-slate-700">Total Hours to Recover (h)</label>
                  <input
                    type="text"
                    value={annexHours}
                    onChange={(e) => setAnnexHours(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-slate-800 rounded px-2.5 py-1 text-xs font-bold focus:ring-1 focus:ring-energycorp-500 print:border-none print:p-0"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5 print:text-slate-700">Core Reason / Exigency</label>
                  <input
                    type="text"
                    value={annexReason}
                    onChange={(e) => setAnnexReason(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-slate-800 rounded px-2.5 py-1 text-xs font-bold focus:ring-1 focus:ring-energycorp-500 print:border-none print:p-0"
                  />
                </div>
              </div>

              {/* Legal Text */}
              <div className="text-[11px] text-slate-600 leading-relaxed space-y-2">
                <p>
                  The undersigned requests authorization to recover the accumulated hours debt of <span className="font-bold text-slate-900">{annexHours} hours</span> resulting from lateness or authorized brief leaves during the current month.
                </p>
                <p>
                  Pursuant to rules established under Section 5.2.1, the recovery of this hour deficit must be completed within the current calendar month. Failure to recover this deficit will entitle the Human Resources Department to apply a direct deduction from the employee's next payslip or accrued holiday balance.
                </p>
              </div>

              {/* Signatures Boxes */}
              <div className="grid grid-cols-2 gap-12 pt-8 border-t border-slate-200">
                <div className="space-y-12">
                  <span className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Employee Signature</span>
                  <div className="border-b border-slate-400 h-1"></div>
                </div>
                <div className="space-y-12">
                  <span className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Supervisor / HR Approval</span>
                  <div className="border-b border-slate-400 h-1"></div>
                </div>
              </div>

            </div>

            {/* Modal Footer Controls */}
            <div className="bg-slate-100 px-6 py-4 border-t border-slate-200 flex justify-end gap-2 print:hidden">
              <button
                type="button"
                onClick={() => setShowAnnex4Modal(false)}
                className="bg-white text-slate-700 hover:bg-slate-50 border border-slate-300 font-bold py-2 px-4 rounded-xl text-xs transition-all"
              >
                Close Form
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold py-2 px-4 rounded-xl text-xs transition-all flex items-center gap-1.5 shadow-sm"
              >
                <Printer className="h-4 w-4" /> Print / Save PDF
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-6 border-t border-slate-800 text-center text-xs mt-12 print:hidden">
        <p>© 2026 ApexGlobal S.p.A. & BioRefine S.r.l. - Internal HR Support Portal</p>
        <p className="text-slate-600 mt-1">Personnel Management Procedure - Section 5 Self-Service Tool (V1.0 - 06/07/2026)</p>
      </footer>

    </div>
  );
}
