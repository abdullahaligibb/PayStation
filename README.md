# PayStation

PayStation ist eine mobile Budget-App mit React Native, Expo und TypeScript. Die App verbindet persönliches Budgeting mit Freundschaften, offenen Beträgen, PayMap und QR-Pay.

## Funktionen

- Registrierung und Login über Supabase
- Profil mit Name, E-Mail, Telefonnummer und Profilbild
- Freunde suchen, Anfragen senden und Anfragen annehmen
- Einnahmen und Ausgaben erfassen
- Offene Beträge mit Freunden verwalten
- Budgetübersicht mit Einnahmen, Ausgaben und offenen Beträgen
- PayMap mit Standortfreigabe für akzeptierte Freunde
- QR-Pay für offene Forderungen über einen TWINT-Link
- Lokale Speicherung für App-Daten mit AsyncStorage

## Installation

```bash
npm install
```

## Supabase einrichten

Damit Login, Profile, Freunde, Profilbilder und PayMap funktionieren, braucht die App eine Supabase-Verbindung. Die Verbindung wird über eine `.env` Datei im Projektordner geladen.

1. Erstelle im Projektordner eine Datei mit dem Namen `.env`.
2. Füge diese Werte ein:

```env
EXPO_PUBLIC_SUPABASE_URL=https://veiglqcxiakfeujxxskd.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_fQkG1QjHNpgjAmO2qCx9UA_e2BevGrE
```

3. Starte Expo danach neu, damit die Variablen geladen werden:

```bash
npx expo start --clear
```

Falls du ein eigenes Supabase-Projekt verwenden möchtest:

1. Erstelle ein neues Projekt in Supabase.
2. Öffne den SQL Editor.
3. Kopiere den Inhalt von `supabase/schema.sql` hinein und führe ihn aus.
4. Öffne `Project Settings > API`.
5. Kopiere die Project URL in `EXPO_PUBLIC_SUPABASE_URL`.
6. Kopiere den Publishable Key in `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
7. Prüfe unter `Authentication`, dass E-Mail-Login aktiv ist.
8. Starte Expo mit `npx expo start --clear` neu.

Wichtig: Der Publishable Key ist für Apps gedacht und darf im Client verwendet werden. Secret Keys oder Service Role Keys gehören nie in die App oder ins Repository.

## Starten

```bash
npx expo start
```

Wenn Expo Go auf dem iPhone im gleichen Netzwerk lange lädt, kann der Tunnel helfen:

```bash
npx expo start --tunnel --clear
```

## Android

```bash
npm run android
```

## iOS

```bash
npm run ios
```

Auf einem iPhone kann die App über Expo Go getestet werden. Dafür müssen Laptop und iPhone im gleichen Netzwerk sein. Wenn das nicht klappt, nutze den Tunnel-Befehl oben.

## Tests

```bash
npm test
npm run typecheck
```

### LB3 Testnachweis

- Branch: `feature/qr-pay-tests`
- Feature: QR-Pay / TWINT QR-Code
- Unit Test positiv: TWINT-Link wird mit Telefonnummer, Betrag und Grund erstellt.
- Unit Test negativ: Leere Telefonnummer und leerer QR-Wert liefern keine Zahlungsdaten.
- Snapshot Test: Das generierte QR-Muster fuer einen festen TWINT-Link bleibt stabil.

## Lokale Persistenz

Die App nutzt `@react-native-async-storage/async-storage`. Budgetdaten, Freunde und offene Beträge werden lokal gespeichert. Supabase wird zusätzlich für Login, Profile, Freundschaftsanfragen, Profilbilder und PayMap-Daten verwendet.
