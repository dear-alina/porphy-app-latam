// Ids are created on the phone, so a record synced twice stays one record (ADR-001).
export function newId(): string {
  const random = Math.random().toString(36).slice(2, 10);
  return `${Date.now().toString(36)}-${random}`;
}
