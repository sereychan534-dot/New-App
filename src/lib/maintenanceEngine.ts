import type {
  EvaluatedSchedule,
  MaintenanceCategory,
  MaintenanceSchedule,
  Motorcycle,
  UserProfile,
} from '../types/moto';
import { addMonthsToDateStr, todayIsoDate } from './validation';

function parseIsoDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function daysBetween(fromIso: string, toIso: string): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  const from = parseIsoDate(fromIso).getTime();
  const to = parseIsoDate(toIso).getTime();
  return Math.round((to - from) / msPerDay);
}

export function evaluateSchedule(
  schedule: MaintenanceSchedule,
  bike: Motorcycle | undefined,
  profile: UserProfile | null
): EvaluatedSchedule {
  const leadDays = profile?.reminderLeadDays ?? 14;
  const leadDist = profile?.reminderLeadDistance ?? 500;
  const today = todayIsoDate();

  if (!schedule.active) {
    return {
      schedule,
      bike,
      status: 'paused',
      remainingDistance: null,
      remainingDays: null,
      healthPercent: 100,
      reasonText: 'Schedule paused',
    };
  }

  const remainingDistance =
    schedule.intervalDistance > 0 && bike ? schedule.nextDueOdometer - bike.odometer : null;
  const remainingDays =
    schedule.intervalMonths > 0 ? daysBetween(today, schedule.nextDueDate) : null;

  let distRatio = 1;
  if (remainingDistance !== null && schedule.intervalDistance > 0) {
    distRatio = Math.max(0, Math.min(1, remainingDistance / schedule.intervalDistance));
  }

  let timeRatio = 1;
  if (remainingDays !== null && schedule.intervalMonths > 0) {
    const totalDays = Math.max(1, schedule.intervalMonths * 30);
    timeRatio = Math.max(0, Math.min(1, remainingDays / totalDays));
  }

  const healthPercent = Math.round(Math.min(distRatio, timeRatio) * 100);

  const isDistOverdue = remainingDistance !== null && remainingDistance <= 0;
  const isTimeOverdue = remainingDays !== null && remainingDays <= 0;

  if (isDistOverdue || isTimeOverdue) {
    const unit = bike?.unit ?? 'km';
    const parts: string[] = [];
    if (isDistOverdue && remainingDistance !== null) {
      parts.push(`${Math.abs(remainingDistance).toLocaleString()} ${unit} overdue`);
    }
    if (isTimeOverdue && remainingDays !== null) {
      parts.push(`${Math.abs(remainingDays)}d past due`);
    }
    return {
      schedule,
      bike,
      status: 'overdue',
      remainingDistance,
      remainingDays,
      healthPercent: 0,
      reasonText: parts.join(' · '),
    };
  }

  const isDistSoon = remainingDistance !== null && remainingDistance <= leadDist;
  const isTimeSoon = remainingDays !== null && remainingDays <= leadDays;

  const unit = bike?.unit ?? 'km';
  if (isDistSoon || isTimeSoon) {
    const parts: string[] = [];
    if (remainingDistance !== null) {
      parts.push(`In ${remainingDistance.toLocaleString()} ${unit}`);
    }
    if (remainingDays !== null) {
      parts.push(`${remainingDays}d left`);
    }
    return {
      schedule,
      bike,
      status: 'due-soon',
      remainingDistance,
      remainingDays,
      healthPercent,
      reasonText: parts.join(' · '),
    };
  }

  const parts: string[] = [];
  if (remainingDistance !== null) {
    parts.push(`${remainingDistance.toLocaleString()} ${unit} remaining`);
  }
  if (remainingDays !== null) {
    parts.push(`${remainingDays}d remaining`);
  }

  return {
    schedule,
    bike,
    status: 'healthy',
    remainingDistance,
    remainingDays,
    healthPercent,
    reasonText: parts.join(' · ') || 'On schedule',
  };
}

export function buildCalendarReminderICS(item: EvaluatedSchedule): string {
  const { schedule, bike } = item;
  const dateCompact = schedule.nextDueDate.replaceAll('-', '');
  const nowStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const bikeLabel = bike ? `${bike.year} ${bike.make} ${bike.model} (${bike.nickname})` : 'Motorcycle';
  const unit = bike?.unit ?? 'km';

  const descriptionLines = [
    `Moto-Care Scheduled Service: ${schedule.title}`,
    `Motorcycle: ${bikeLabel}`,
    `Category: ${schedule.category}`,
    `Target Odometer: ${schedule.nextDueOdometer.toLocaleString()} ${unit}`,
    `Priority: ${schedule.priority.toUpperCase()}`,
  ];

  const escapeICS = (str: string) =>
    str.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Moto-Care//Service Scheduler//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:motocare-${schedule.id}@moto-care.app`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART;VALUE=DATE:${dateCompact}`,
    `SUMMARY:${escapeICS(`Moto-Care: ${schedule.title} (${bike?.nickname ?? 'Bike'})`)}`,
    `DESCRIPTION:${escapeICS(descriptionLines.join('\n'))}`,
    'BEGIN:VALARM',
    'TRIGGER:-P3D',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeICS(`Upcoming service due in 3 days: ${schedule.title}`)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function downloadCalendarICS(item: EvaluatedSchedule): void {
  const content = buildCalendarReminderICS(item);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `moto-care-${item.schedule.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export interface RecommendedScheduleTemplate {
  title: string;
  category: MaintenanceCategory;
  intervalDistance: number;
  intervalMonths: number;
  priority: 'routine' | 'critical';
}

export function getDefaultTemplates(unit: 'km' | 'mi'): RecommendedScheduleTemplate[] {
  const factor = unit === 'mi' ? 0.62 : 1;
  const roundTo500 = (n: number) => Math.max(500, Math.round((n * factor) / 500) * 500);

  return [
    {
      title: 'Engine Oil & Filter Change',
      category: 'Engine Oil',
      intervalDistance: roundTo500(5000),
      intervalMonths: 6,
      priority: 'critical',
    },
    {
      title: 'Chain Clean, Lube & Tension Check',
      category: 'Chain & Sprocket',
      intervalDistance: roundTo500(1000),
      intervalMonths: 2,
      priority: 'routine',
    },
    {
      title: 'Brake Fluid Flush & Pad Inspection',
      category: 'Brakes',
      intervalDistance: roundTo500(12000),
      intervalMonths: 12,
      priority: 'critical',
    },
    {
      title: 'Tire Tread & Cold Pressure Check',
      category: 'Tires',
      intervalDistance: roundTo500(3000),
      intervalMonths: 3,
      priority: 'routine',
    },
    {
      title: 'Valve Clearance Inspection',
      category: 'Valve Clearance',
      intervalDistance: roundTo500(24000),
      intervalMonths: 24,
      priority: 'critical',
    },
  ];
}

export function computeStarterDates(months: number) {
  const today = todayIsoDate();
  return {
    lastServiceDate: today,
    nextDueDate: addMonthsToDateStr(today, months),
  };
}
