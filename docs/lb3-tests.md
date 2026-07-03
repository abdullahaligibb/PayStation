# LB3 Tests

## Mykyta - Offene Beträge

Branch: `feature/open-amounts-tests-mykyta`

Feature: Übersicht und Saldo der offenen Beträge

- Unit Test positiv: Forderungen und Schulden werden getrennt summiert und zum korrekten Saldo verrechnet.
- Unit Test negativ: Eine leere Liste liefert für Forderungen, Schulden und Saldo jeweils `0`.
- Snapshot Test: Die Zusammenfassung mit Saldo und Einträgen bleibt bei festen Testdaten stabil.

Dateien:

- `tests/openAmounts.test.ts`
- `tests/__snapshots__/openAmounts.test.ts.snap`
- `src/utils/openAmounts.ts`
