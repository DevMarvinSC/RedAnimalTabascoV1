import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../../firebaseConfig';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';
import { COLORS } from '../theme/colors';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    if (!email || !password) return Alert.alert('Ups', 'Completa todos los campos');
    try {
      await signInWithEmailAndPassword(auth, email, password);
      Alert.alert('¡Bienvenido!', 'Has iniciado sesión');
    } catch (error) {
      // Manejo de errores amigable
      let mensaje = 'Ocurrió un error al iniciar sesión.';
      if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found') {
        mensaje = 'El correo o la contraseña son incorrectos.';
      } else if (error.code === 'auth/invalid-email') {
        mensaje = 'El formato del correo no es válido.';
      }
      Alert.alert('Error', mensaje);
    }
  };

  const handleForgot = async () => {
    if (!email) return Alert.alert('Ups', 'Escribe tu correo primero');
    try {
      await sendPasswordResetEmail(auth, email);
      Alert.alert('Listo', 'Revisa tu correo para restablecer la contraseña');
    } catch (error) {
      Alert.alert('Error', 'No se pudo enviar el correo. Verifica que sea correcto.');
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined} 
      style={{ flex: 1, backgroundColor: COLORS.background }}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.logo}>🐾</Text>
        <Text style={styles.title}>Red Animal Tabasco</Text>
        <Text style={styles.subtitle}>Bienvenido de nuevo</Text>

        <CustomInput label="Correo" value={email} onChangeText={setEmail}
          autoCapitalize="none" keyboardType="email-address" placeholder="correo@ejemplo.com" />
        <CustomInput label="Contraseña" value={password} onChangeText={setPassword}
          secureTextEntry placeholder="********" />

        <CustomButton title="Iniciar Sesión" onPress={handleLogin} />
        <Text style={styles.link} onPress={handleForgot}>¿Olvidaste tu contraseña?</Text>

        <View style={styles.footer}>
          <Text style={styles.footerText}>¿No tienes cuenta? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles.footerLink}>Regístrate aquí</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flexGrow: 1, 
    justifyContent: 'center', 
    padding: 24, 
    paddingTop: 60,
    backgroundColor: COLORS.background 
  },
  logo: { fontSize: 64, textAlign: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', color: COLORS.text, textAlign: 'center', marginBottom: 6 },
  subtitle: { fontSize: 14, color: COLORS.textLight, textAlign: 'center', marginBottom: 30 },
  link: { color: COLORS.primary, textAlign: 'center', marginTop: 12, fontWeight: '600' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 30 },
  footerText: { color: COLORS.textLight },
  footerLink: { color: COLORS.secondary, fontWeight: 'bold' },
});