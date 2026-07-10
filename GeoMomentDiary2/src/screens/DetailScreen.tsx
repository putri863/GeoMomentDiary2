import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal, // Tambahkan Modal untuk pop-up foto fullscreen
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import MapView, { Marker } from 'react-native-maps';
import { getMomentById, deleteMoment } from '../database/db';
import { Moment, RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Detail'>;

export default function DetailScreen({ route, navigation }: Props) {
  const { id } = route.params;
  const [moment, setMoment] = useState<Moment | null>(null);
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false); // State untuk mengontrol zoom foto

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      async function load() {
        const data = await getMomentById(id);
        if (isActive) setMoment(data);
      }
      load();
      return () => {
        isActive = false;
      };
    }, [id])
  );

  if (!moment) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>Membuka kenangan...</Text>
      </View>
    );
  }

  const handleDelete = () => {
    Alert.alert(
      'Hapus Kenangan',
      `Ingin menghapus catatan "${moment.judul}" secara permanen?`,
      [
        { text: 'Urungkan', style: 'cancel' },
        {
          text: 'Ya, Hapus',
          style: 'destructive',
          onPress: async () => {
            await deleteMoment(id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  const hasLocation = moment.latitude != null && moment.longitude != null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      
      {/* Wadah Foto Utama - Sekarang Bisa Diketuk untuk Memperbesar */}
      <TouchableOpacity 
        activeOpacity={0.9} 
        onPress={() => moment.foto_path && setIsModalVisible(true)}
        style={styles.imageContainer}
      >
        {moment.foto_path ? (
          <Image source={{ uri: moment.foto_path }} style={styles.photo} />
        ) : (
          <View style={[styles.photo, styles.photoPlaceholder]}>
            <Text style={{ fontSize: 44 }}>🖼️</Text>
          </View>
        )}
        
        {/* Indikator Petunjuk bahwa Foto Bisa Diklik */}
        {moment.foto_path && (
          <View style={styles.zoomHintBadge}>
            <Text style={styles.zoomHintText}>🔍 Ketuk untuk memperbesar</Text>
          </View>
        )}

        {hasLocation && (
          <View style={styles.floatingBadge}>
            <Text style={styles.floatingBadgeText}>
              📍 {moment.latitude!.toFixed(5)}, {moment.longitude!.toFixed(5)}
            </Text>
          </View>
        )}
      </TouchableOpacity>

      <View style={styles.contentCard}>
        <View style={styles.headerInfo}>
          <Text style={styles.title}>{moment.judul}</Text>
          <Text style={styles.date}>📅 {moment.tanggal}</Text>
        </View>
        
        <Text style={styles.body}>{moment.isi_catatan || 'Tidak ada teks deskripsi.'}</Text>

        {hasLocation && (
          <View style={styles.mapSection}>
            <Text style={styles.sectionLabel}>🌍 Peta Lokasi:</Text>
            <MapView
              style={styles.map}
              initialRegion={{
                latitude: moment.latitude!,
                longitude: moment.longitude!,
                latitudeDelta: 0.008,
                longitudeDelta: 0.008,
              }}
              scrollEnabled={false}
              zoomEnabled={false}
            >
              <Marker
                coordinate={{ latitude: moment.latitude!, longitude: moment.longitude! }}
                title={moment.judul}
              />
            </MapView>
          </View>
        )}

        <View style={styles.creativeActionsContainer}>
          <TouchableOpacity
            style={[styles.creativeBtn, styles.creativeEditBtn]}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('Form', { id: moment.id })}
          >
            <Text style={styles.btnIcon}>✏️</Text>
            <Text style={styles.creativeBtnTextEdit}>Ubah Data</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.creativeBtn, styles.creativeDeleteBtn]}
            activeOpacity={0.8}
            onPress={handleDelete}
          >
            <Text style={styles.btnIcon}>🗑️</Text>
            <Text style={styles.creativeBtnTextDelete}>Hapus</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ==================== MODAL PREVIEW FOTO FULLSCREEN ==================== */}
      <Modal
        visible={isModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.modalBackground}>
          {/* Tombol Tutup di Atas Luas */}
          <TouchableOpacity 
            style={styles.closeModalButton} 
            onPress={() => setIsModalVisible(false)}
          >
            <Text style={styles.closeModalText}>✕ Tutup</Text>
          </TouchableOpacity>

          {/* Render Foto Ukuran Besar Maksimal */}
          {moment.foto_path && (
            <Image 
              source={{ uri: moment.foto_path }} 
              style={styles.fullScreenPhoto} 
              resizeMode="contain" 
            />
          )}
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC' },
  loadingText: { fontSize: 14, color: '#64748B', fontWeight: '500' },
  imageContainer: { width: '100%', height: 280, position: 'relative' },
  photo: { width: '100%', height: '100%' },
  photoPlaceholder: { justifyContent: 'center', alignItems: 'center', backgroundColor: '#E2E8F0' },
  
  // Badge Info Petunjuk Zoom
  zoomHintBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  zoomHintText: { color: '#FFF', fontSize: 11, fontWeight: '500' },

  floatingBadge: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  floatingBadgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: '600', letterSpacing: 0.4 },
  
  contentCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -20,
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  headerInfo: { marginBottom: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9', paddingBottom: 14 },
  title: { fontSize: 22, fontWeight: '800', color: '#0F172A', letterSpacing: -0.3 },
  date: { fontSize: 12, color: '#64748B', fontWeight: '600', marginTop: 6 },
  body: { fontSize: 15, color: '#334155', lineHeight: 24, fontWeight: '400' },
  
  mapSection: { marginTop: 24 },
  sectionLabel: { fontSize: 14, fontWeight: '700', color: '#0F172A', marginBottom: 10, letterSpacing: 0.2 },
  map: { width: '100%', height: 180, borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0' },
  
  creativeActionsContainer: { flexDirection: 'row', marginTop: 32, marginBottom: 20, gap: 12 },
  creativeBtn: { flexDirection: 'row', height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  creativeEditBtn: { flex: 2, backgroundColor: '#E2E8F0' },
  creativeDeleteBtn: { flex: 1, backgroundColor: '#FEE2E2' },
  btnIcon: { fontSize: 15, marginRight: 6 },
  creativeBtnTextEdit: { color: '#334155', fontWeight: '700', fontSize: 14 },
  creativeBtnTextDelete: { color: '#EF4444', fontWeight: '700', fontSize: 14 },

  // STYLING BARU UNTUK POP-UP ZOOM FOTO
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.95)', // Background hitam gelap pekat
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeModalButton: {
    position: 'absolute',
    top: 40,
    right: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    zIndex: 10,
  },
  closeModalText: { color: '#FFF', fontWeight: '700', fontSize: 13 },
  fullScreenPhoto: {
    width: '100%',
    height: '80%',
  },
});