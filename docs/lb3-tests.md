# LB3 Tests

## Abdullah - PayMap

Feature: PayMap und Radar

- Unit Test positiv: `getPayMapReceivableAmount` berechnet offene Forderungen für einen sichtbaren Freund.
- Unit Test negativ: `getNearbyDebtFriends` liefert keinen Radar-Treffer, wenn ein Freund nur bezahlte oder zahlbare Beträge hat.
- Snapshot Test: PayMap Radar Snapshot mit Kartenregion, Radar-Reihenfolge und nahen Freunden mit offener Forderung.

Dateien:

- `tests/payMap.test.ts`
- `tests/__snapshots__/payMap.test.ts.snap`
- `src/utils/payMap.ts`
