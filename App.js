// App.js
import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator, crpZEAWYtiB6bJ16NuLbGCc6CZ6jJdKfb63 } from '@react-navigation/native-stack';
import { onAuthStateChanged } from 'firebase/auth';
import * as Notifications from 'expo-notifications';
import { auth } from './firebaseConfig';

// Pantallas
import SplashScreen from './src/pages/SplashScreen';
import LoginScreen from './src/pages/LoginScreen';
import RegisterScreen from './src/pages/RegisterScreen';
import DashboardScreen from './src/pages/DashboardScreen';

// Ayuda
import HelpScreen from './src/pages/HelpScreen';
import HelpDetailScreen from './src/pages/HelpDetailScreen';

// Adopciones
import AdoptionsScreen from './src/pages/Adoptions/AdoptionsScreen';
import AdoptScreen from './src/pages/Adoptions/AdoptScreen';
import GiveAdoptionScreen from './src/pages/Adoptions/GiveAdoptionScreen';
import PetDetailScreen from './src/pages/Adoptions/PetDetailScreen';
import MyAdoptionsScreen from './src/pages/Adoptions/MyAdoptionsScreen';
import EditAdoptionScreen from './src/pages/Adoptions/EditAdoptionScreen';

// Mascotas del Usuario
import PetsScreen from './src/pages/UserPets/PetsScreen';
import MyPetsScreen from './src/pages/UserPets/MyPetsScreen';
import AddPetScreen from './src/pages/UserPets/AddPetScreen';
import EditPetScreen from './src/pages/UserPets/EditPetScreen';

// Agenda
import AgendaScreen from './src/pages/Agenda/AgendaScreen';
import AddEventScreen from './src/pages/Agenda/AddEventScreen';

// User Settings
import SettingsScreen from './src/pages/User/SettingsScreen';

//  Reportes
import CreateReportScreen from './src/pages/Reports/CreateReportScreen';
import ReportsScreen from './src/pages/Reports/ReportsScreen';
import ReportsWallScreen from './src/pages/Reports/ReportsWallScreen';
import ReportDetailScreen from './src/pages/Reports/ReportDetailScreen';
import MyReportsScreen from './src/pages/Reports/MyReportsScreen';


import { COLORS } from './src/theme/colors';

const Stack = createNativeStackNavigator();

// Configuración global de notificaciones (se ejecuta al cargar el archivo)
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Escuchar los cambios de autenticación
    const unsubscribe = onAuthStateChanged(auth, (authenticatedUser) => {
      setUser(authenticatedUser);
      setIsLoading(false);
    });

    // Pedir permisos de notificación al iniciar la app
    const requestPermissions = async () => {
      const { status } = await Notifications.getPermissionsAsync();
      if (status !== 'granted') {
        await Notifications.requestPermissionsAsync();
      }
    };
    requestPermissions();

    // Limpiamos el listener al desmontar
    return unsubscribe;
  }, []);

  // 1. Mientras Firebase revisa AsyncStorage, mostramos Splash
  if (isLoading) {
    return <SplashScreen />;
  }

  // 2. Si ya cargó, decidimos qué stack mostrar
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' },
          contentStyle: { backgroundColor: COLORS.background },
        }}
      >
        {user ? (
          // === RUTAS PRIVADAS (Usuario logueado) ===
          <>
            <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ headerShown: false }} />

            {/* Mascotas */}
            <Stack.Screen name="Pets" component={PetsScreen} options={{ title: 'Mascotas' }} />
            <Stack.Screen name="MyPets" component={MyPetsScreen} options={{ title: 'Mis Mascotas' }} />
            <Stack.Screen name="AddPet" component={AddPetScreen} options={{ title: 'Agregar Mascota' }} />
            <Stack.Screen name="EditPet" component={EditPetScreen} options={{ title: 'Editar Mascota' }} />

            {/* Ayuda */}
            <Stack.Screen name="Help" component={HelpScreen} options={{ title: 'Muestra tu apoyo' }} />
            <Stack.Screen name="HelpDetail" component={HelpDetailScreen} options={({ route }) => ({ title: route.params?.associationName || 'Detalle' })} />

            {/* Adopciones */}
            <Stack.Screen name="Adoptions" component={AdoptionsScreen} options={{ title: 'Adopciones' }} />
            <Stack.Screen name="GiveAdoption" component={GiveAdoptionScreen} options={{ title: 'Dar en Adopción' }} />
            <Stack.Screen name="Adopt" component={AdoptScreen} options={{ title: 'Mascotas en Adopción' }} />
            <Stack.Screen name="PetDetail" component={PetDetailScreen} options={{ title: 'Detalle de Mascota' }} />
            <Stack.Screen name="MyAdoptions" component={MyAdoptionsScreen} options={{ title: 'Mis Adopciones' }} />
            <Stack.Screen name="EditAdoption" component={EditAdoptionScreen} options={{ title: 'Editar Publicación' }} />

            {/* Agenda */}
            <Stack.Screen name="Agenda" component={AgendaScreen} options={{ title: 'Agenda' }} />
            <Stack.Screen name="AddEvent" component={AddEventScreen} options={{ title: 'Nuevo Evento' }} />

            <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Configuración' }} />
            <Stack.Screen name="CreateReport" component={CreateReportScreen} options={{ title: 'Reportar Animal' }} />
            <Stack.Screen name="Reports" component={ReportsScreen} options={{ title: 'Reportes' }} />
            <Stack.Screen name="ReportsWall" component={ReportsWallScreen} options={{ title: 'Muro de Alertas' }} />
            <Stack.Screen name="ReportDetail" component={ReportDetailScreen} options={{ title: 'Detalle del Reporte' }} />
            <Stack.Screen name="MyReports" component={MyReportsScreen} options={{ title: 'Mis Reportes' }} />


          </>
        ) : (
          // === RUTAS PÚBLICAS (Sin sesión) ===
          <>
            <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Crear Cuenta' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}