import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { COLORS } from '../theme/colors';

export default function CustomButton({ title, onPress, variant = 'primary', style }) {
  const bg = variant === 'primary' ? COLORS.primary :
             variant === 'secondary' ? COLORS.secondary :
             COLORS.accent;
  return (
    <TouchableOpacity style={[styles.btn, { backgroundColor: bg }, style]} onPress={onPress}>
      <Text style={styles.text}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: { padding: 14, borderRadius: 10, alignItems: 'center', marginVertical: 6 },
  text: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});