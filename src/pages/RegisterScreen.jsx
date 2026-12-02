import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { ref, set } from 'firebase/database';
import { auth, db } from '../../firebaseConfig';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';
import { COLORS } from '../theme/colors';

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleRegister = async () => {
    if (!name || !email || !password || !address ||!phone) return Alert.alert('Ups', 'Completa los campos obligatorios');
    if (password.length < 6) return Alert.alert('Ups', 'La contraseña debe tener al menos 6 caracteres');

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await updateProfile(user, { displayName: name });
      
      // Guardamos los nuevos campos en la BD
      await set(ref(db, `users/${user.uid}`), {
        name: name,
        email: email,
        isRescuer: false,
        phone: phone || 'No Proporcionado',
        address: address || 'No Proporcionado',
        createdAt: new Date().toISOString(),
      });

      Alert.alert('¡Bienvenido!', 'Tu cuenta ha sido creada');
      // El App.js se encargará de redirigir automáticamente
    } catch (error) {
      if (error.code === 'auth/email-already-in-use') {
        Alert.alert('Correo en uso', 'Este correo ya está registrado.');
      } else {
        Alert.alert('Error', 'Ocurrió un error al registrar.');
      }
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: COLORS.background }}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.logo}>🐾</Text>
        <Text style={styles.title}>Crea tu cuenta</Text>
        
        <CustomInput label="Nombre completo *" value={name} onChangeText={setName} placeholder="Ej. Juan Pérez" />
        <CustomInput label="Teléfono *" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="Ej. 9931234567" />
        <CustomInput label="Dirección *" value={address} onChangeText={setAddress} placeholder="Ej. Calle Falsa 123" />
        <CustomInput label="Correo *" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="correo@ejemplo.com" />
        <CustomInput label="Contraseña *" value={password} onChangeText={setPassword} secureTextEntry placeholder="Mínimo 6 caracteres" />

        <CustomButton title="Registrarme" onPress={handleRegister} />

        <View style={styles.footer}>
          <Text style={styles.footerText}>¿Ya tienes cuenta? </Text>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.footerLink}>Inicia sesión</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: 24, paddingTop: 60, backgroundColor: COLORS.background },
  logo: { fontSize: 64, textAlign: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', color: COLORS.text, textAlign: 'center', marginBottom: 30 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 30 },
  footerText: { color: COLORS.textLight },
  footerLink: { color: COLORS.secondary, fontWeight: 'bold' },
});