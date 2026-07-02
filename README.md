# PayStation

PayStation ist eine mobile Budget-App mit React Native, Expo und TypeScript. Diese erste Version enthält eine einfache Startseite und ein Formular zum Erfassen von Transaktionen.

## Funktionen in dieser Basisversion

- Demo-Profil `Demo User`
- Startseite mit verfügbarem Budget, Einnahmen und Ausgaben
- Liste der gespeicherten Transaktionen
- Neue Einnahmen oder Ausgaben erfassen
- Validierung für Betrag und Kategorie
- Lokale Speicherung mit AsyncStorage

## Installation

```bash
npm install
```

## Starten

```bash
npx expo start
```

## Android

```bash
npm run android
```

## iOS

```bash
npm run ios
```

Auf einem iPhone kann die App über Expo Go getestet werden. Dafür müssen Laptop und iPhone im gleichen Netzwerk sein.

## Tests

```bash
npm test
npm run typecheck
```

## Lokale Persistenz

Die App nutzt `@react-native-async-storage/async-storage`. Beim ersten Start werden Demo-Daten gespeichert. Neu erfasste Transaktionen bleiben nach einem Neustart erhalten.

Supabase tokens:
EXPO_PUBLIC_SUPABASE_URL=https://veiglqcxiakfeujxxskd.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_fQkG1QjHNpgjAmO2qCx9UA_e2BevGrE
