import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useMediaLibraryPermissions } from 'expo-image-picker';
import { COLORS } from '../theme/colors';

export default function ImagePickerField({ imageBase64, onImagePicked }) {
    const [mediaLibraryPermission, rpZEAWYtiB6bJ16NuLbGCc6CZ6jJdKfb63] = useMediaLibraryPermissions();
    const requestPermissions = async (type) => {
        if (type === 'camera') {
            const { status } = await ImagePicker.requestCameraPermissionsAsync();
            return status === 'granted';
        } else {
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync;
            return status === 'granted';
        }
    };

    const pickFromGallery = async () => {
        if (!mediaLibraryPermission?.granted) {
            const newPermission = await rpZEAWYtiB6bJ16NuLbGCc6CZ6jJdKfb63();
            if (!newPermission.granted) {
                return Alert.alert('Permiso requerido', 'Necesitamos acceso a tu galería.');
            }
        }
        

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.5, // Calidad media para que el Base64 no sea gigante
            base64: true, // 👈 Pedimos Base64
        });

        if (!result.canceled) {
            onImagePicked(result.assets[0].base64);
        }
    };

    const takePhoto = async () => {
        const granted = await requestPermissions('camera');
        if (!granted) {
            return Alert.alert('Permiso requerido', 'Necesitamos acceso a la cámara para tomar la foto.');
        }

        const result = await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.5,
            base64: true, // 👈 Pedimos Base64
        });

        if (!result.canceled) {
            onImagePicked(result.assets[0].base64);
        }
    };

    return (
        <View style={styles.wrapper}>
            <Text style={styles.label}>Fotografía *</Text>

            {imageBase64 ? (
                <View style={styles.previewContainer}>
                    <Image
                        source={{ uri: `data:image/jpeg;base64,${imageBase64}` }}
                        style={styles.preview}
                    />
                    <TouchableOpacity style={styles.changeButton} onPress={pickFromGallery}>
                        <Text style={styles.changeButtonText}>Cambiar foto</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <View style={styles.emptyBox}>
                    <Text style={styles.emptyIcon}>📷</Text>
                    <Text style={styles.emptyText}>Aún no has seleccionado una foto</Text>
                    <View style={styles.buttonRow}>
                        <TouchableOpacity style={styles.pickButton} onPress={pickFromGallery}>
                            <Text style={styles.pickButtonText}>🖼️ Galería</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.pickButton} onPress={takePhoto}>
                            <Text style={styles.pickButtonText}>📷 Cámara</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: { marginBottom: 16 },
    label: { color: COLORS.text, marginBottom: 6, fontWeight: '600' },
    emptyBox: {
        borderWidth: 1.5,
        borderStyle: 'dashed',
        borderColor: COLORS.border,
        borderRadius: 12,
        padding: 20,
        alignItems: 'center',
        backgroundColor: COLORS.surface,
    },
    emptyIcon: { fontSize: 32, marginBottom: 6 },
    emptyText: { color: COLORS.textLight, fontSize: 13, marginBottom: 12 },
    buttonRow: { flexDirection: 'row', gap: 10 },
    pickButton: {
        backgroundColor: COLORS.primary,
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 8,
        marginHorizontal: 4,
    },
    pickButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
    previewContainer: { alignItems: 'center' },
    preview: {
        width: '100%',
        height: 200,
        borderRadius: 12,
        backgroundColor: COLORS.border,
    },
    changeButton: {
        marginTop: 8,
        paddingVertical: 8,
        paddingHorizontal: 14,
        backgroundColor: COLORS.surface,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    changeButtonText: { color: COLORS.text, fontWeight: '600', fontSize: 13 },
});