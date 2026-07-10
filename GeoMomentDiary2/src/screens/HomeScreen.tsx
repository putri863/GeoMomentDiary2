import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { getAllMoments } from '../database/db';
import { Moment, RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export default function HomeScreen({ navigation }: Props) {
  const [moments, setMoments] = useState<Moment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      async function loadData() {
        setLoading(true);
        const data = await getAllMoments();
        if (isActive) {
          setMoments(data);
          setLoading(false);
        }
      }
      loadData();
      return () => {
        isActive = false;
      };
    }, [])
  );

  const renderItem = ({ item }: { item: Moment }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.9}
      onPress={() => navigation.navigate('Detail', { id: item.id })}
    >
      {item.foto_path ? (
        <Image source={{ uri: item.foto_path }} style={styles.thumbnail} />
      ) : (
        <View style={[styles.thumbnail, styles.thumbnailPlaceholder]}>
          <Text style={styles.placeholderText}>🖼️</Text>
        </View>
      )}
      <View style={styles.cardInfo}>
        <View style={styles.cardHeaderRow}>
          <Text style={styles.cardTitle} numberOfLines={1}>{item.judul}</Text>
          <Text style={styles.cardDate}>{item.tanggal.split(' - ')[0]}</Text>
        </View>
        
        <Text style={styles.cardSnippet} numberOfLines={2}>
          {item.isi_catatan || 'Tidak ada catatan tambahan.'}
        </Text>
        
        {item.latitude != null && item.longitude != null && (
          <View style={styles.badgeContainer}>
            <Text style={styles.cardCoord}>
              📍 {item.latitude.toFixed(5)}, {item.longitude.toFixed(5)}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Menyesuaikan StatusBar dengan warna bawaan header kamu */}
      <StatusBar barStyle="dark-content" backgroundColor="#9dd7dc" />
      
    
      <View style={styles.topActionContainer}>
        <TouchableOpacity
          style={styles.topAddButton}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('Form', {})}
        >
          <Text style={styles.topAddButtonIcon}>📝</Text>
          <Text style={styles.topAddButtonText}>Tambah Moment Baru</Text>
        </TouchableOpacity>
      </View>

      {moments.length === 0 && !loading ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>🍃</Text>
          <Text style={styles.emptyText}>Goresan Kisahmu Kosong</Text>
          <Text style={styles.emptySubText}>
            Ketuk tombol di atas untuk mengabadikan perjalanan hari ini.
          </Text>
        </View>
      ) : (
        <FlatList
          data={moments}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  
  // Wadah pembungkus tombol tepat di bawah header asli
  topActionContainer: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
    backgroundColor: '#F8FAFC', // Menyesuaikan background aplikasi agar bersih
  },
  
  // Desain tombol kustom "Tambah Moment Baru" yang modern
  topAddButton: {
    flexDirection: 'row',
    backgroundColor: '#1E293B', // Warna slate dark pekat agar kontras dan kreatif
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  topAddButtonIcon: { fontSize: 16, marginRight: 8 },
  topAddButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700', letterSpacing: 0.3 },

  // Gaya Kartu List Jurnal
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 14,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#475569',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  thumbnail: { width: 80, height: 80, borderRadius: 12, backgroundColor: '#E2E8F0' },
  thumbnailPlaceholder: { justifyContent: 'center', alignItems: 'center' },
  placeholderText: { fontSize: 28 },
  cardInfo: { flex: 1, marginLeft: 14, height: 80, justifyContent: 'space-between' },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A', flex: 1, marginRight: 8 },
  cardDate: { fontSize: 11, fontWeight: '500', color: '#94A3B8' },
  cardSnippet: { fontSize: 13, color: '#475569', lineHeight: 17 },
  badgeContainer: {
    alignSelf: 'flex-start',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 2,
  },
  cardCoord: { fontSize: 11, color: '#2563EB', fontWeight: '600' },
  
  // Empty State Style
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyText: { fontSize: 18, fontWeight: '700', color: '#334155' },
  emptySubText: { fontSize: 13, color: '#64748B', marginTop: 6, textAlign: 'center', lineHeight: 19 },
});