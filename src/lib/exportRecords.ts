import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatPdfCurrency, formatWorldCurrency } from './currencies';
import type {
  CurrencyCode,
  EvaluatedSchedule,
  Motorcycle,
  ServiceRecord,
} from '../types/moto';
import { todayIsoDate } from './validation';

export function formatCurrency(amount: number, currency: CurrencyCode): string {
  return formatWorldCurrency(amount, currency);
}

export function exportServiceRecordsPDF(params: {
  ownerName: string;
  ownerEmail: string;
  currency: CurrencyCode;
  bikes: Motorcycle[];
  selectedBike: Motorcycle | null;
  records: ServiceRecord[];
  schedules: EvaluatedSchedule[];
}): void {
  const { ownerName, ownerEmail, currency, bikes, selectedBike, records, schedules } = params;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const bikeMap = new Map(bikes.map((b) => [b.id, b]));

  // Header band
  doc.setFillColor(14, 17, 22);
  doc.rect(0, 0, pageWidth, 34, 'F');

  doc.setTextColor(245, 158, 11);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('MOTO-CARE', 14, 15);

  doc.setTextColor(241, 245, 249);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('OFFICIAL MOTORCYCLE SERVICE & REPAIR DOSSIER', 14, 22);

  doc.setFontSize(8.5);
  doc.setTextColor(148, 163, 184);
  doc.text(`Generated: ${todayIsoDate()}`, pageWidth - 14, 15, { align: 'right' });
  doc.text(`Owner: ${ownerName} (${ownerEmail})`, pageWidth - 14, 22, { align: 'right' });

  let cursorY = 42;

  // Vehicle Specification Block
  doc.setTextColor(15, 20, 27);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(
    selectedBike
      ? `Vehicle Profile: ${selectedBike.year} ${selectedBike.make} ${selectedBike.model}`
      : `Fleet Summary (${bikes.length} Motorcycles)`,
    14,
    cursorY
  );
  cursorY += 5;

  if (selectedBike) {
    autoTable(doc, {
      startY: cursorY,
      theme: 'grid',
      styles: { fontSize: 8.5, cellPadding: 2.5, textColor: [30, 41, 59] },
      headStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: 'bold' },
      body: [
        [
          'Nickname',
          selectedBike.nickname,
          'VIN / Frame',
          selectedBike.vin || 'Not recorded',
        ],
        [
          'License Plate',
          selectedBike.licensePlate || 'Not recorded',
          'Displacement',
          `${selectedBike.engineCc} cc`,
        ],
        [
          'Current Odometer',
          `${selectedBike.odometer.toLocaleString()} ${selectedBike.unit}`,
          'Verified Entries',
          `${records.length} service records`,
        ],
      ],
    });
    cursorY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;
  }

  // Cost & Maintenance KPIs
  const totalSpend = records.reduce((sum, r) => sum + (r.cost || 0), 0);
  const lastRecord = [...records].sort((a, b) => b.serviceDate.localeCompare(a.serviceDate))[0];

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, cursorY, pageWidth - 28, 16, 2, 2, 'FD');

  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text('TOTAL RECORDED SPEND', 18, cursorY + 6);
  doc.text('VERIFIED LOG ENTRIES', 82, cursorY + 6);
  doc.text('LATEST SERVICE DATE', 142, cursorY + 6);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text(formatPdfCurrency(totalSpend, currency), 18, cursorY + 12.5);
  doc.text(String(records.length), 82, cursorY + 12.5);
  doc.text(lastRecord ? lastRecord.serviceDate : 'None', 142, cursorY + 12.5);

  cursorY += 24;

  // Service & Repair Ledger Table
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Verified Maintenance & Repair History', 14, cursorY);
  cursorY += 4;

  const sortedRecords = [...records].sort((a, b) => b.serviceDate.localeCompare(a.serviceDate));

  autoTable(doc, {
    startY: cursorY,
    head: [['Date', 'Bike', 'Odometer', 'Service / Repair', 'Category', 'Provider', 'Parts', 'Cost']],
    body:
      sortedRecords.length > 0
        ? sortedRecords.map((rec) => {
            const bike = bikeMap.get(rec.bikeId);
            const unit = bike?.unit ?? 'km';
            return [
              rec.serviceDate,
              bike ? `${bike.make} ${bike.model}` : 'Motorcycle',
              `${rec.odometerAtService.toLocaleString()} ${unit}`,
              `${rec.title}\n(${rec.serviceType})`,
              rec.category,
              rec.providerName || 'DIY / Owner',
              rec.partsSummary || '—',
              formatPdfCurrency(rec.cost, currency),
            ];
          })
        : [['—', '—', '—', 'No service records logged for this selection', '—', '—', '—', '—']],
    styles: { fontSize: 7.8, cellPadding: 2.2, overflow: 'linebreak', textColor: [30, 41, 59] },
    headStyles: { fillColor: [15, 20, 27], textColor: [248, 250, 252], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: {
      0: { cellWidth: 20 },
      2: { cellWidth: 22, halign: 'right' },
      7: { cellWidth: 19, halign: 'right' },
    },
  });

  cursorY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 9;

  // Upcoming Maintenance Schedule Appendix
  if (schedules.length > 0) {
    if (cursorY > 245) {
      doc.addPage();
      cursorY = 20;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 20, 27);
    doc.text('Active Maintenance Schedule & Next Intervals', 14, cursorY);
    cursorY += 4;

    autoTable(doc, {
      startY: cursorY,
      head: [['Task', 'Category', 'Last Service', 'Next Due Odo', 'Next Due Date', 'Status']],
      body: schedules.map((ev) => {
        const unit = ev.bike?.unit ?? 'km';
        return [
          ev.schedule.title,
          ev.schedule.category,
          `${ev.schedule.lastServiceDate} (${ev.schedule.lastServiceOdometer.toLocaleString()} ${unit})`,
          `${ev.schedule.nextDueOdometer.toLocaleString()} ${unit}`,
          ev.schedule.nextDueDate,
          ev.status.toUpperCase(),
        ];
      }),
      styles: { fontSize: 7.8, cellPadding: 2.2, textColor: [30, 41, 59] },
      headStyles: { fillColor: [51, 65, 85], textColor: [255, 255, 255], fontStyle: 'bold' },
    });
  }

  // Footer on every page
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Moto-Care Cloud-Synced Service Record · Page ${i} of ${pageCount}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 8,
      { align: 'center' }
    );
  }

  const slug = selectedBike
    ? `${selectedBike.year}-${selectedBike.make}-${selectedBike.model}`.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    : 'fleet';
  doc.save(`moto-care-service-dossier-${slug}-${todayIsoDate()}.pdf`);
}

function escapeCsvCell(val: string | number): string {
  const str = String(val ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportServiceRecordsCSV(params: {
  bikes: Motorcycle[];
  selectedBike: Motorcycle | null;
  records: ServiceRecord[];
  currency: CurrencyCode;
}): void {
  const { bikes, selectedBike, records, currency } = params;
  const bikeMap = new Map(bikes.map((b) => [b.id, b]));
  const sorted = [...records].sort((a, b) => b.serviceDate.localeCompare(a.serviceDate));

  const headers = [
    'Service Date',
    'Motorcycle',
    'VIN',
    'License Plate',
    'Odometer',
    'Unit',
    'Title',
    'Service Type',
    'Category',
    'Provider / Shop',
    'Technician',
    'Parts Replaced',
    `Cost (${currency})`,
    'Warranty (Months)',
    'Notes',
  ];

  const rows = sorted.map((rec) => {
    const bike = bikeMap.get(rec.bikeId);
    return [
      rec.serviceDate,
      bike ? `${bike.year} ${bike.make} ${bike.model} (${bike.nickname})` : rec.bikeId,
      bike?.vin ?? '',
      bike?.licensePlate ?? '',
      rec.odometerAtService,
      bike?.unit ?? 'km',
      rec.title,
      rec.serviceType,
      rec.category,
      rec.providerName,
      rec.technician,
      rec.partsSummary,
      rec.cost.toFixed(2),
      rec.warrantyMonths,
      rec.notes,
    ].map(escapeCsvCell);
  });

  const csvContent = [headers.map(escapeCsvCell).join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const slug = selectedBike
    ? `${selectedBike.make}-${selectedBike.model}`.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    : 'fleet';
  link.href = url;
  link.download = `moto-care-records-${slug}-${todayIsoDate()}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportFullJSONBackup(params: {
  bikes: Motorcycle[];
  schedules: EvaluatedSchedule[];
  records: ServiceRecord[];
}): void {
  const payload = {
    exportedAt: new Date().toISOString(),
    application: 'Moto-Care',
    motorcycles: params.bikes,
    maintenanceSchedules: params.schedules.map((s) => s.schedule),
    serviceRecords: params.records,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `moto-care-cloud-backup-${todayIsoDate()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
