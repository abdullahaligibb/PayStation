import QRCode from 'qrcode';

export function buildTwintLink({ amount, recipientPhone, reason }: { amount: number; recipientPhone: string; reason: string }) {
  // TWINT liest diese Parameter aus dem Link.
  const params = new URLSearchParams({
    phone: recipientPhone,
    amount: amount.toFixed(2),
    message: reason
  });

  return `twint://payment?${params.toString()}`;
}

export function normalizePhone(phone: string) {
  const trimmed = phone.trim();

  if (!trimmed) return '';

  if (trimmed.startsWith('+')) {
    return `+${trimmed.replace(/\D/g, '')}`;
  }

  return trimmed.replace(/\D/g, '');
}

export function createQrCells(value: string) {
  if (!value) {
    return { size: 0, cells: [] as boolean[] };
  }

  // Die qrcode-Library macht aus dem Link schwarze/weisse QR-Zellen.
  const qr = QRCode.create(value, { errorCorrectionLevel: 'M' });
  return {
    size: qr.modules.size,
    cells: Array.from(qr.modules.data, cell => Boolean(cell))
  };
}
