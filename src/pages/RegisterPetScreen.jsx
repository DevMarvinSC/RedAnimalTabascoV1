// src/pages/RegisterPetScreen.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../theme/colors';

export default function RegisterPetScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>🐶 Registrar Mascota</Text>
      <Text style={styles.text}>Aquí irá el formulario.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  title: { fontSize: 22, fontWeight: 'bold', color: COLORS.text, marginBottom: 8 },
  text: { color: COLORS.textLight },
});