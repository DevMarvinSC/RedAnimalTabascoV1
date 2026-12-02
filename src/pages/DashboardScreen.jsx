import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { signOut } from 'firebase/auth';
import { ref, get } from 'firebase/database';
import { auth, db } from '../../firebaseConfig';
import DashboardCard from '../components/DashboardCard';
import { COLORS } from '../theme/colors';

export default function DashboardScreen({ navigation }) {
  const [userName, setUserName] = useState('');

  useEffect(() => {
    const fetchUserName = async () => {
      const user = auth.currentUser;
      if (!user) return;

      try {
        const snapshot = await get(ref(db, `users/${user.uid}/name`));
        if (snapshot.exists()) {
          setUserName(snapshot.val());
        } else if (user.displayName) {
          setUserName(user.displayName);
        } else {
          setUserName('amigo');
        }
      } catch (error) {
        console.log(error);
        setUserName(user.displayName || 'amigo');
      }
    };
    fetchUserName();
  }, []);

  const handleLogout = () => {
    Alert.alert(
      'Cerrar sesión',
      '¿Estás seguro de que quieres cerrar la sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Salir',
          style: 'destructive',
          onPress: async () => {
            await signOut(auth);
          }
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>

        {/* Encabezado con diseño flexible */}
        <View style={styles.header}>
          
          <View style={styles.headerTextContainer}>
            <Text style={styles.hello} numberOfLines={1} ellipsizeMode="tail">
              Hola, {userName} 👋
            </Text>
            <Text style={styles.subtitle}>¿Qué quieres hacer hoy?</Text>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TouchableOpacity onPress={() => navigation.navigate('Settings')} style={{ marginRight: 15 }}>
              <Text style={{ fontSize: 20 }}>⚙️</Text>
            </TouchableOpacity>
          </View>


          <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
            <Text style={styles.logoutText}>Cerrar Sesión</Text>
          </TouchableOpacity>

          
        </View>

        <View style={styles.grid}>
          <DashboardCard
            icon="🐶🐈"
            title="Mis Mascota"
            description="Mira información sobre tus mascotas"
            onPress={() => navigation.navigate('Pets')}
          />
          <DashboardCard
            icon="🆘"
            title="Reportar!!"
            description="Reporta un incidente, como abandono, maltrato, etc."
            onPress={() => navigation.navigate('Reports')} //Por crear sección
          />

          <DashboardCard
            icon="🏠"
            title="Adopciones"
            description="Descubre mascotas que buscan hogar"
            onPress={() => navigation.navigate('Adoptions')}
          />

          <DashboardCard
            icon="🤝"
            title="Muestra Tu Apoyo"
            description="Mira cómo puedes ayudar a que la causa continúe"
            onPress={() => navigation.navigate('Help')}
          />
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
    paddingTop: 40, // Margen superior para que el texto no pegue en el borde
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  headerTextContainer: {
    flex: 1,          // Permite que el texto ocupe el espacio disponible
    marginRight: 10,  // Separación del botón
  },
  hello: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textLight,
    marginTop: 2,
  },
  logoutButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: COLORS.surface, // Fondo blanco
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  logoutText: {
    color: COLORS.danger,
    fontWeight: 'bold',
    fontSize: 14,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between'
  },
});