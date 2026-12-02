import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { COLORS } from '../theme/colors';

export default function DatePickerField({ 
  label, 
  value, 
  onChange, 
  placeholder = 'Seleccionar fecha',
  mode = 'future', // 'future' | 'past' | 'any'
}) {
  const [show, setShow] = useState(false);

  const getDateValue = () => {
    if (value) {
      const d = new Date(value);
      if (!isNaN(d.getTime())) return d;
    }
    return new Date();
  };

  const formatDisplayDate = (dateStr) => {
    if (!dateStr) return placeholder;
    const [year, month, day] = dateStr.split('-');
    return `${day}-${month}-${year}`;
  };

  const handleChange = (event, selectedDate) => {
    if (Platform.OS === 'android') setShow(false);
    if (event.type === 'set' && selectedDate) {
      const year = selectedDate.getFullYear();
      const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const day = String(selectedDate.getDate()).padStart(2, '0');
      onChange(`${year}-${month}-${day}`);
    } else {
      setShow(false);
    }
  };

  // Configurar límites según el modo
  const getMinMaxDates = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (mode === 'future') {
      // Solo hoy y futuro
      return { minimumDate: today, maximumDate: undefined };
    }
    if (mode === 'past') {
      // Solo hoy y pasado
      return { minimumDate: undefined, maximumDate: today };
    }
    // mode === 'any'
    return { minimumDate: undefined, maximumDate: undefined };
  };

  const { minimumDate, maximumDate } = getMinMaxDates();

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity style={styles.inputBox} onPress={() => setShow(true)}>
        <Text style={value ? styles.valueText : styles.placeholderText}>
          {formatDisplayDate(value)}
        </Text>
      </TouchableOpacity>

      {show && (
        <DateTimePicker
          value={getDateValue()}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleChange}
          minimumDate={minimumDate}
          maximumDate={maximumDate}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 15 },
  label: { color: COLORS.text, marginBottom: 6, fontWeight: '600' },
  inputBox: {
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    padding: 12,
    borderRadius: 10,
  },
  valueText: { color: COLORS.text, fontSize: 14 },
  placeholderText: { color: COLORS.textLight, fontSize: 14 },
});