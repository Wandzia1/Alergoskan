/**
 * Polska odmiana liczebnika: 1 alergen, 2–4 alergeny (poza 12–14), 5+ alergenów.
 */
export function allergenCountLabel(n: number): string {
  if (n === 1) return '1 alergen w profilu';
  const lastDigit = n % 10;
  const lastTwo = n % 100;
  const few = lastDigit >= 2 && lastDigit <= 4 && !(lastTwo >= 12 && lastTwo <= 14);
  return `${n} ${few ? 'alergeny' : 'alergenów'} w profilu`;
}

/** Data w formacie dd.mm.rrrr, gg:mm (czas lokalny). */
export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
