import type { DatabaseSync } from 'node:sqlite';

/**
 * Prevents CSV spreadsheet formula injection (=, +, -, @, tab, CR)
 */
export function sanitizeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  const trimmed = str.replace(/\r?\n/g, ' ');
  const safe = /^[=+\-@\t\r]/.test(trimmed) ? `'${trimmed}` : trimmed;
  return `"${safe.replace(/"/g, '""')}"`;
}

/**
 * Formats an IST ISO date string for YYYY-MM-DD comparisons using Asia/Kolkata (+05:30).
 */
export function getTodayIstDate(): string {
  const now = new Date();
  const istFormatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return istFormatter.format(now);
}

export function generateEnquiryReference(): string {
  const datePart = getTodayIstDate().replace(/-/g, '');
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `VK-ENQ-${datePart}-${randomPart}`;
}

export function recordAuditLog(
  db: DatabaseSync,
  actorEmail: string,
  action: string,
  entityType: string,
  entityId: string | number,
  details = ''
): void {
  db.prepare(
    `INSERT INTO audit_logs (actor_email, action, entity_type, entity_id, details) VALUES (?, ?, ?, ?, ?)`
  ).run(actorEmail, action, entityType, String(entityId), details);
}
