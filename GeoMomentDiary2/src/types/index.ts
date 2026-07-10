// Bentuk data satu "momen" sebagaimana tersimpan di tabel SQLite
export interface Moment {
  id: number;
  judul: string;
  isi_catatan: string | null;
  tanggal: string;
  foto_path: string | null;
  latitude: number | null;
  longitude: number | null;
}

// Payload yang dipakai saat insert/update (tanpa id)
export interface MomentInput {
  judul: string;
  isiCatatan: string;
  tanggal: string; // Tanda tanya (?) dihapus agar klop dan tidak merah di FormScreen
  fotoPath: string | null;
  latitude: number | null;
  longitude: number | null;
}

// Daftar rute + parameter untuk React Navigation (native-stack)
export type RootStackParamList = {
  Home: undefined;
  Detail: { id: number };
  Form: { id?: number };
};