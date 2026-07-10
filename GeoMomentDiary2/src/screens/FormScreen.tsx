import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { addMoment, updateMoment, getMomentById } from '../database/db';
import { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Form'>;

export default function FormScreen({ route, navigation }: Props) {
  const editingId = route.params?.id;
  const isEditing = !!editingId;

  const [judul, setJudul] = useState<string>('');
  const [isiCatatan, setIsiCatatan] = useState<string>('');
  const [fotoPath, setFotoPath] = useState<string | null>(null);
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [locationLoading, setLocationLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);

  // Jika mode edit, muat data lama dari database SQLite
  useEffect(() => {
    async function loadExisting() {
      if (isEditing && editingId != null) {
        const data = await getMomentById(editingId);
        if (data) {
          setJudul(data.judul);
          setIsiCatatan(data.isi_catatan ?? '');
          setFotoPath(data.foto_path);
          setLatitude(data.latitude);
          setLongitude(data.longitude);
          setLocationLoading(false);
        }
      }
    }
    loadExisting();
  }, [isEditing, editingId]);

  // Jika buat baru, deteksi GPS otomatis saat halaman terbuka
  useEffect(() => {
    if (!isEditing) {
      detectLocation();
    }
  }, [isEditing]);

  async function detectLocation() {
    setLocationLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Izin Lokasi Ditolak',
          'Aplikasi memerlukan izin lokasi untuk mencatat koordinat moment.'
        );
        setLocationLoading(false);
        return;
      }
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setLatitude(position.coords.latitude);
      setLongitude(position.coords.longitude);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      Alert.alert('Gagal Mendapatkan Lokasi', message);
    } finally {
      setLocationLoading(false);
    }
  }

  async function handleTakePhoto() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Izin Kamera Ditolak',
        'Aplikasi memerlukan izin kamera untuk mengambil foto moment.'
      );
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.6,
      allowsEditing: false,
    });
    if (!result.canceled) {
      setFotoPath(result.assets[0].uri);
    }
  }

  async function handleSave() {
    if (!judul.trim()) {
      Alert.alert('Validasi', 'Judul moment tidak boleh kosong.');
      return;
    }
    setSaving(true);
    try {
      const sekarang = new Date();
      // Menyusun string tanggal & jam terbaru
      const tanggalBaru = sekarang.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }) + ` - ${sekarang.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}`;

      if (isEditing && editingId != null) {
        // Pembaruan: Menggunakan nilai 'tanggalBaru' agar waktu pengeditan terupdate total ke detik ini
        await updateMoment(editingId, {
          judul: judul.trim(),
          isiCatatan: isiCatatan.trim(),
          tanggal: tanggalBaru, 
          fotoPath,
          latitude,
          longitude,
        });
      } else {
        await addMoment({
          judul: judul.trim(),
          isiCatatan: isiCatatan.trim(),
          tanggal: tanggalBaru,
          fotoPath,
          latitude,
          longitude,
        });
      }
      navigation.goBack();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      Alert.alert('Gagal Menyimpan', message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#fff' }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.container} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        
        <Text style={styles.label}>Nama Moment Serumu ⭐</Text>
        <TextInput
          style={styles.input}
          placeholder="Kasih nama moment hari ini..."
          placeholderTextColor="#A09E95"
          value={judul}
          onChangeText={setJudul}
        />

        <Text style={styles.label}>Ekspresikan Ceritamu Disini 💬</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Gimana keseruan atau kejadian uniknya? Tulis di sini ya!"
          placeholderTextColor="#A09E95"
          value={isiCatatan}
          onChangeText={setIsiCatatan}
          multiline
          numberOfLines={5}
        />

        <Text style={styles.label}>Foto Kenangan 📸</Text>
        <TouchableOpacity style={styles.photoBox} activeOpacity={0.7} onPress={handleTakePhoto}>
          {fotoPath ? (
            <Image source={{ uri: fotoPath }} style={styles.photoPreview} />
          ) : (
            <View style={{ alignItems: 'center', gap: 6 }}>
              <Text style={{ fontSize: 32, color: '#FFD700' }}>⚡</Text>
              <Text style={styles.photoBoxText}>Klik untuk Potret Kamera</Text>
            </View>
          )}
        </TouchableOpacity>
        
        {/* Tombol Potret Ulang Foto nempel pas di bawah area box foto */}
        {fotoPath && (
          <TouchableOpacity style={styles.retakeBtn} onPress={handleTakePhoto} activeOpacity={0.6}>
            <Text style={styles.retakeText}>🔄 Ambil Ulang Foto</Text>
          </TouchableOpacity>
        )}

        <Text style={styles.label}>📍 Koordinat GPS:</Text>
        <View style={styles.locationBox}>
          {locationLoading ? (
            <ActivityIndicator color="#4A6FA5" size="small" />
          ) : latitude != null && longitude != null ? (
            <Text style={styles.locationText}>
              📍 {latitude.toFixed(6)}, {longitude.toFixed(6)}
            </Text>
          ) : (
            <Text style={styles.locationText}>Lokasi belum terdeteksi</Text>
          )}
          
          <TouchableOpacity onPress={detectLocation} activeOpacity={0.6}>
            <Text style={styles.refreshText}>Cek GPS Terbaru</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.saveBtn}
          activeOpacity={0.8}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.saveBtnText}>
              Simpan Memori Kebahagiaan ✨
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  label: { fontSize: 13, fontWeight: '700', color: '#1E2A44', marginBottom: 8, marginTop: 20, letterSpacing: 0.2 },
  input: {
    borderWidth: 1,
    borderColor: '#EBE9E1',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 14,
    color: '#1E2A44',
    backgroundColor: '#FAF9F6'
  },
  textArea: { height: 120, textAlignVertical: 'top' },
  photoBox: {
    height: 200,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#D0CFC7',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    backgroundColor: '#FAF9F6',
  },
  photoBoxText: { fontSize: 13, color: '#8892A6', fontWeight: '600' },
  photoPreview: { width: '100%', height: '100%' },
  retakeBtn: {
    alignSelf: 'center',
    backgroundColor: '#F2F1ED',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    marginTop: 10,
  },
  retakeText: { color: '#1E2A44', fontWeight: '700', fontSize: 12 },
  locationBox: {
    backgroundColor: '#F0F4FA',
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  locationText: { fontSize: 14, color: '#1E2A44', fontWeight: '600' },
  refreshText: { fontSize: 13, color: '#4A6FA5', fontWeight: '700' },
  saveBtn: {
    backgroundColor: '#E74C3C',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 32,
    elevation: 3,
    shadowColor: '#E74C3C',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  saveBtnText: { color: '#FFF', fontWeight: '700', fontSize: 15, letterSpacing: 0.3 },
});