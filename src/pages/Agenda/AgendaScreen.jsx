import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { ref, onValue, remove } from 'firebase/database';
import { auth, db } from '../../../firebaseConfig';
import { COLORS } from '../../theme/colors';

import { LocaleConfig } from 'react-native-calendars';

LocaleConfig.locales['es'] = {
  monthNames: ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'],
  monthNamesShort: ['Ene.','Feb.','Mar.','Abr.','May.','Jun.','Jul.','Ago.','Sep.','Oct.','Nov.','Dic.'],
  dayNames: ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'],
  dayNamesShort: ['Dom.','Lun.','Mar.','Mié.','Jue.','Vie.','Sáb.'],
  today: 'Hoy'
};
LocaleConfig.defaultLocale = 'es';

export default function AgendaScreen({ navigation }) {
  const [events, setEvents] = useState([]);
  const [markedDates, setMarkedDates] = useState({});
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);

  const user = auth.currentUser;

  useEffect(() => { 
    if (!user) return;
    const agendaRef = ref(db, `agenda/${user.uid}`);
    const unsubscribe = onValue(agendaRef, (snapshot) => {
      const data = snapshot.val();
      const eventList = [];
      const marks = {};

      if (data) {
        Object.keys(data).forEach(key => {
          const ev = { id: key, ...data[key] };
          eventList.push(ev);
          
          // Marcar el día en el calendario
          if (ev.date) {
            marks[ev.date] = { 
              marked: true, 
              dotColor: COLORS.primary,
              selected: ev.date === selectedDate,
              selectedColor: COLORS.secondary
            };
          }
        });
      }
      setEvents(eventList);
      setMarkedDates(marks);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, selectedDate]);

  // Filtrar eventos del día seleccionado
  const eventsForSelectedDay = events.filter(ev => ev.date === selectedDate);

  const handleDelete = (event) => {
    Alert.alert(
      'Eliminar evento',
      `¿Borrar "${event.title}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              // Si tiene notificación programada, la cancelamos
              if (event.notificationId) {
                const Notifications = require('expo-notifications');
                await Notifications.cancelScheduledNotificationAsync(event.notificationId);
              }
              await remove(ref(db, `agenda/${user.uid}/${event.id}`));
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar');
            }
          }
        }
      ]
    );
  };

  const renderEvent = ({ item }) => (
    <View style={styles.eventCard}>
      <View style={styles.eventInfo}>
        <Text style={styles.eventTitle}>{item.title}</Text>
        <Text style={styles.eventMeta}>{item.petName} · {item.time || 'Todo el día'}</Text>
        {item.notes ? <Text style={styles.eventNotes}>{item.notes}</Text> : null}
      </View>
      <TouchableOpacity onPress={() => handleDelete(item)}>
        <Text style={styles.deleteIcon}>🗑️</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Calendar
        onDayPress={(day) => setSelectedDate(day.dateString)}
        markedDates={markedDates}
        theme={{
          backgroundColor: COLORS.background,
          calendarBackground: COLORS.surface,
          todayTextColor: COLORS.primary,
          arrowColor: COLORS.primary,
          textMonthFontWeight: 'bold',
        }}
        style={styles.calendar}
      />

      <View style={styles.listHeader}>
        <Text style={styles.dateTitle}>
          {selectedDate === new Date().toISOString().split('T')[0] ? 'Hoy' : selectedDate}
        </Text>
        <Text style={styles.eventCount}>{eventsForSelectedDay.length} evento(s)</Text>
      </View>

      <FlatList
        data={eventsForSelectedDay}
        renderItem={renderEvent}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyIcon}>🗓️</Text>
            <Text style={styles.emptyText}>Sin eventos este día</Text>
          </View>
        }
      />

      <TouchableOpacity 
        style={styles.fab} 
        onPress={() => navigation.navigate('AddEvent', { selectedDate })}
      >
        <Text style={styles.fabText}>+ Nuevo Evento</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  calendar: { marginBottom: 10 },
  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 10 },
  dateTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text },
  eventCount: { fontSize: 13, color: COLORS.textLight },
  list: { paddingHorizontal: 16, paddingBottom: 100 },
  eventCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  eventInfo: { flex: 1 },
  eventTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.text },
  eventMeta: { fontSize: 13, color: COLORS.primary, marginTop: 2 },
  eventNotes: { fontSize: 12, color: COLORS.textLight, marginTop: 4, fontStyle: 'italic' },
  deleteIcon: { fontSize: 20, padding: 8 },
  emptyBox: { alignItems: 'center', marginTop: 40 },
  emptyIcon: { fontSize: 50, marginBottom: 8 },
  emptyText: { color: COLORS.textLight },
  fab: {
    position: 'absolute', bottom: 20, left: 20, right: 20,
    backgroundColor: COLORS.primary, paddingVertical: 15,
    borderRadius: 12, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.2, shadowRadius: 5, elevation: 5,
  },
  fabText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});