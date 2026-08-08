import { describe, expect, it } from 'vitest';
import { buildTwintLink, createQrCells, normalizePhone } from '../src/utils/qrPay';

function qrRows(value: string) {
  const qr = createQrCells(value);

  return {
    size: qr.size,
    rows: Array.from({ length: qr.size }, (_, rowIndex) => {
      const start = rowIndex * qr.size;
      return qr.cells.slice(start, start + qr.size).map(cell => cell ? '#' : '.').join('');
    })
  };
}

describe('QR-Pay feature', () => {
  it('builds a TWINT payment link with amount, phone and reason', () => {
    const link = buildTwintLink({
      amount: 12.5,
      recipientPhone: '+41791234567',
      reason: 'Pizza Abend'
    });

    expect(link).toBe('twint://payment?phone=%2B41791234567&amount=12.50&message=Pizza+Abend');
  });

  it('returns no phone and no QR cells when required payment data is missing', () => {
    expect(normalizePhone('   ')).toBe('');
    expect(createQrCells('')).toEqual({ size: 0, cells: [] });
  });

  it('keeps the generated QR pattern stable', () => {
    const link = buildTwintLink({
      amount: 8,
      recipientPhone: normalizePhone('+41 79 222 33 44'),
      reason: 'Kaffee'
    });

    expect(qrRows(link)).toMatchSnapshot();
  });
});
