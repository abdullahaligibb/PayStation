export function chf(amount: number): string {
  return `${amount.toFixed(2)} CHF`;
}

export function germanDate(date = new Date()): string {
  return new Intl.DateTimeFormat('de-CH', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }).format(date);
}

export function monthYearLabel(date = new Date()): string {
  return new Intl.DateTimeFormat('de-CH', { month: 'long', year: 'numeric' }).format(date);
}
