import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { COLORS } from '../../theme/colors';

export default function AdoptionsScreen({ navigation }) {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>¿Cómo quieres ayudar?</Text>
      <Text style={styles.subtitle}>Elige una opción para continuar</Text>

      <TouchableOpacity 
        style={styles.optionCard} 
        onPress={() => navigation.navigate('GiveAdoption')}
      >
        <Text style={styles.optionIcon}>🏠</Text>
        <View style={styles.optionTextContainer}>
          <Text style={styles.optionTitle}>Dar en adopción</Text>
          <Text style={styles.optionDesc}>Publica una mascota que busca hogar</Text>
        </View>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.optionCard} 
        onPress={() => navigation.navigate('MyAdoptions')}
      >
        <Text style={styles.optionIcon}>📋</Text>
        <View style={styles.optionTextContainer}>
          <Text style={styles.optionTitle}>Mis adopciones</Text>
          <Text style={styles.optionDesc}>Revisa las mascotas que has publicado o adoptado</Text>
        </View>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.optionCard} 
        onPress={() => navigation.navigate('Adopt')}
      >
        <Text style={styles.optionIcon}>❤️</Text>
        <View style={styles.optionTextContainer}>
          <Text style={styles.optionTitle}>Quiero adoptar</Text>
          <Text style={styles.optionDesc}>Descubre mascotas que buscan un hogar</Text>
        </View>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20 },
  header: { fontSize: 22, fontWeight: 'bold', color: COLORS.text, marginBottom: 4 },
  subtitle: { fontSize: 14, color: COLORS.textLight, marginBottom: 24 },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 18,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 3,
  },
  optionIcon: { fontSize: 32, marginRight: 14 },
  optionTextContainer: { flex: 1 },
  optionTitle: { fontSize: 17, fontWeight: 'bold', color: COLORS.text },
  optionDesc: { fontSize: 13, color: COLORS.textLight, marginTop: 2 },
  arrow: { fontSize: 26, color: COLORS.border, marginLeft: 8 },
});