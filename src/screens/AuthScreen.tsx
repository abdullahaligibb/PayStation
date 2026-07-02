import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import AppCard from '../components/AppCard';
import PrimaryButton from '../components/PrimaryButton';
import { supabase } from '../services/supabase';
import { colors, radii } from '../theme';

export default function AuthScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const nextEmail = email.trim().toLowerCase();

    if (!nextEmail || !nextEmail.includes('@') || password.length < 6) {
      setError('Bitte gib eine gültige E-Mail und mindestens 6 Zeichen Passwort ein.');
      setMessage('');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    const result = mode === 'login'
      ? await supabase.auth.signInWithPassword({ email: nextEmail, password })
      : await supabase.auth.signUp({ email: nextEmail, password });

    setLoading(false);

    if (result.error) {
      setError(result.error.message);
      return;
    }

    setMessage(mode === 'login' ? 'Login erfolgreich.' : 'Account erstellt. Prüfe deine E-Mail, falls Supabase eine Bestätigung verlangt.');
  };

  return (
    <View style={styles.screen}>
      <Text style={styles.brand}>PayStation</Text>
      <AppCard style={styles.card}>
        <Text style={styles.title}>{mode === 'login' ? 'Einloggen' : 'Registrieren'}</Text>
        <Text style={styles.copy}>Melde dich an, damit Freunde und PayMap über Supabase synchronisiert werden können.</Text>
        <Text style={styles.label}>E-Mail</Text>
        <TextInput style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="dein.name@mail.ch" />
        <Text style={styles.label}>Passwort</Text>
        <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry placeholder="Mindestens 6 Zeichen" />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {message ? <Text style={styles.message}>{message}</Text> : null}
        <PrimaryButton onPress={submit}>{loading ? 'Bitte warten...' : mode === 'login' ? 'Einloggen' : 'Account erstellen'}</PrimaryButton>
        <PrimaryButton variant="secondary" onPress={() => {
          setMode(mode === 'login' ? 'signup' : 'login');
          setError('');
          setMessage('');
        }}>
          {mode === 'login' ? 'Neuen Account erstellen' : 'Ich habe schon einen Account'}
        </PrimaryButton>
      </AppCard>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'center',
    padding: 18,
    backgroundColor: colors.background
  },
  brand: {
    color: colors.navy,
    fontSize: 34,
    fontWeight: '900',
    marginBottom: 18
  },
  card: {
    gap: 12
  },
  title: {
    color: colors.navy,
    fontSize: 24,
    fontWeight: '900'
  },
  copy: {
    color: colors.textSoft,
    lineHeight: 20
  },
  label: {
    color: colors.text,
    fontWeight: '800'
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    borderRadius: radii.md,
    padding: 13,
    color: colors.text
  },
  error: {
    color: colors.red,
    fontWeight: '700'
  },
  message: {
    color: colors.green,
    fontWeight: '700'
  }
});
