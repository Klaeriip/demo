import { CameraView, useCameraPermissions } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';
import React, { FC, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';

// ==========================================================
// 1. Tipler
// ==========================================================
type Product = {
  id: number;
  name: string;
  price: number;
  rating: number;
  reviewCount: number;
  image: string;
  brand: string;
  freeShipping: boolean;
};

type SortKey = 'default' | 'price-low' | 'price-high' | 'rating';

type ProductCardProps = { product: Product; onPreviewPress: () => void };
type SearchBarProps = { searchQuery: string; onSearchChange: (text: string) => void };
type SortModalProps = {
  visible: boolean;
  onClose: () => void;
  onSort: (key: SortKey) => void;
  currentSortBy: SortKey;
};

// ==========================================================
// 2. Veriler
// ==========================================================
const PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'Pamuk Yorgan',
    price: 299.99,
    rating: 4.5,
    reviewCount: 234,
    image: 'https://p1-img-yatas.mncdn.com/mnresize/1100/940/YTS903877_d_image_1.jpg?v=1741013105128',
    brand: 'Yataş',
    freeShipping: true,
  },
  {
    id: 2,
    name: 'Handy Yastık',
    price: 449.99,
    rating: 4.7,
    reviewCount: 156,
    image: 'https://p1-img-yatas.mncdn.com/mnresize/1100/940/1212330_d_image_1.jpg?v=1753707911091',
    brand: 'Yataş',
    freeShipping: true,
  },
  {
    id: 3,
    name: "Canto & Silver 2'li Set",
    price: 1299.9,
    rating: 4.9,
    reviewCount: 512,
    image: 'https://p1-img-yatas.mncdn.com/mnresize/1100/940/13460546_d_image_1.jpg?v=1746617712452',
    brand: 'Yataş',
    freeShipping: true,
  },
  {
    id: 4,
    name: 'Battaniye',
    price: 899.0,
    rating: 4.6,
    reviewCount: 301,
    image: 'https://p1-img-yatas.mncdn.com/mnresize/1100/940/13013675_d_image_1.jpg?v=1748444409143',
    brand: 'Yataş',
    freeShipping: false,
  },
  {
    id: 5,
    name: 'Komodin',
    price: 749.5,
    rating: 4.3,
    reviewCount: 89,
    image: 'https://p1-img-yatas.mncdn.com/mnresize/1100/940/13497405_d_image_1.jpg?v=1746443293077',
    brand: 'Yataş',
    freeShipping: true,
  },
];

const SORT_OPTIONS: Record<SortKey, string> = {
  default: 'Önerilen Sıralama',
  'price-low': 'Fiyata Göre (Artan)',
  'price-high': 'Fiyata Göre (Azalan)',
  rating: 'En Yüksek Puan',
};

// ==========================================================
// 3. Bileşenler
// ==========================================================

// Ürün Kartı
const ProductCard: FC<ProductCardProps> = ({ product, onPreviewPress }) => {
  const [isFavorite, setIsFavorite] = useState(false);

  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.8}>
      <View style={styles.imageContainer}>
        <Image source={{ uri: product.image }} style={styles.image} resizeMode="cover" />
        {product.freeShipping && (
          <View style={styles.shippingBadge}>
            <Text style={styles.shippingText}>Ücretsiz Kargo</Text>
          </View>
        )}
        <TouchableOpacity style={styles.favoriteButton} onPress={() => setIsFavorite(!isFavorite)}>
          <Icon name={isFavorite ? 'heart' : 'heart-outline'} size={20} color={isFavorite ? 'red' : '#333'} />
        </TouchableOpacity>
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.brand}>{product.brand}</Text>
        <Text style={styles.name} numberOfLines={2}>{product.name}</Text>

        <View style={styles.ratingRow}>
          <Icon name="star" size={14} color="#facc15" />
          <Text style={styles.ratingText}>{product.rating}</Text>
          <Text style={styles.reviewText}>({product.reviewCount})</Text>
        </View>

        <View style={styles.priceRow}>
          <Text style={styles.price}>{product.price.toFixed(2)} TL</Text>
          <TouchableOpacity style={styles.previewButton} onPress={onPreviewPress}>
            <Icon name="camera-outline" size={20} color="#fff" />
            <Text style={styles.previewButtonText}>Önizle</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

// Arama Çubuğu
const SearchBar: FC<SearchBarProps> = ({ searchQuery, onSearchChange }) => (
  <View style={styles.searchContainer}>
    <Icon name="search-outline" size={18} color="#888" style={styles.searchIcon} />
    <TextInput
      style={styles.searchInput}
      placeholder="Ürün, marka ara..."
      placeholderTextColor="#888"
      value={searchQuery}
      onChangeText={onSearchChange}
    />
    {searchQuery ? (
      <TouchableOpacity onPress={() => onSearchChange('')}>
        <Icon name="close-circle" size={20} color="#aaa" />
      </TouchableOpacity>
    ) : null}
  </View>
);

// Sıralama Modalı
const SortModal: FC<SortModalProps> = ({ visible, onClose, onSort, currentSortBy }) => (
  <Modal visible={visible} transparent animationType="slide">
    <TouchableOpacity style={styles.modalOverlay} onPress={onClose} activeOpacity={1}>
      <View style={styles.modalContent}>
        <Text style={styles.modalTitle}>Sırala</Text>
        {(Object.keys(SORT_OPTIONS) as SortKey[]).map((key) => (
          <TouchableOpacity
            key={key}
            style={[styles.sortOption, currentSortBy === key && styles.sortOptionActive]}
            onPress={() => {
              onSort(key);
              onClose();
            }}
          >
            <Text style={[styles.sortOptionText, currentSortBy === key && { color: '#f97316', fontWeight: '600' }]}>
              {SORT_OPTIONS[key]}
            </Text>
            {currentSortBy === key && <Icon name="checkmark" size={18} color="#f97316" />}
          </TouchableOpacity>
        ))}
      </View>
    </TouchableOpacity>
  </Modal>
);

// ==========================================================
// 4. Ana Bileşen
// ==========================================================
const App: FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('default');
  const [modalVisible, setModalVisible] = useState(false);

  const [isCameraVisible, setCameraVisible] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const [mediaLibraryPermission, requestMediaLibraryPermission] = MediaLibrary.usePermissions({ writeOnly: true });
  const cameraRef = useRef<CameraView>(null);
  const [capturePhotoUri, setCapturePhotoUri] = useState<string | null>(null);

  const filteredAndSortedProducts = useMemo(() => {
    let filtered = PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.brand.toLowerCase().includes(searchQuery.toLowerCase())
    );

    switch (sortBy) {
      case 'price-low':
        return [...filtered].sort((a, b) => a.price - b.price);
      case 'price-high':
        return [...filtered].sort((a, b) => b.price - a.price);
      case 'rating':
        return [...filtered].sort((a, b) => b.rating - a.rating);
      default:
        return filtered;
    }
  }, [searchQuery, sortBy]);

  // Kamera işlemleri
  const handlePreviewPress = async () => {
    if (!permission?.granted) {
      const { status } = await requestPermission();
      if (status !== 'granted') return alert('Kamerayı kullanmak için izin vermeniz gerekiyor.');
    }

    if (!mediaLibraryPermission?.granted) {
      const { status } = await requestMediaLibraryPermission();
      if (status !== 'granted') alert('Fotoğrafları kaydetmek için izin vermelisiniz.');
    }

    setCapturePhotoUri(null);
    setCameraVisible(true);
  };

  const takePicture = async () => {
    if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync();
      if (photo) setCapturePhotoUri(photo.uri);
    }
  };

  const savePhoto = async () => {
    if (capturePhotoUri && mediaLibraryPermission?.granted) {
      try {
        await MediaLibrary.saveToLibraryAsync(capturePhotoUri);
        alert('Fotoğraf galeriye kaydedildi!');
      } catch (err) {
        console.error(err);
        alert('Fotoğraf kaydedilemedi.');
      }
    }
  };

  const uploadPhoto = async () => {
    if (capturePhotoUri) {
      alert('Fotoğraf sisteme yüklendi! (Simülasyon)');
      setCapturePhotoUri(null);
      setCameraVisible(false);
    }
  };

  const renderCameraModal = () => (
    <Modal
      visible={isCameraVisible}
      animationType="slide"
      onRequestClose={() => {
        setCameraVisible(false);
        setCapturePhotoUri(null);
      }}
    >
      <View style={styles.cameraContainer}>
        {capturePhotoUri ? (
          <Image source={{ uri: capturePhotoUri }} style={styles.capturedPhoto} />
        ) : (
          <CameraView style={styles.camera} ref={cameraRef} facing="back">
            <View style={styles.cameraControls}>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => {
                  setCameraVisible(false);
                  setCapturePhotoUri(null);
                }}
              >
                <Icon name="close" size={30} color="#fff" />
              </TouchableOpacity>
            </View>
          </CameraView>
        )}

        <View style={styles.cameraActionButtons}>
          {capturePhotoUri ? (
            <>
              <TouchableOpacity style={styles.cameraActionButton} onPress={() => setCapturePhotoUri(null)}>
                <Icon name="camera-reverse-outline" size={24} color="#fff" />
                <Text style={styles.cameraActionButtonText}>Tekrar Çek</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cameraActionButton} onPress={savePhoto}>
                <Icon name="save-outline" size={24} color="#fff" />
                <Text style={styles.cameraActionButtonText}>Kaydet</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cameraActionButton} onPress={uploadPhoto}>
                <Icon name="cloud-upload-outline" size={24} color="#fff" />
                <Text style={styles.cameraActionButtonText}>Yükle</Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity style={styles.takePictureButton} onPress={takePicture} />
          )}
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <SearchBar searchQuery={searchQuery} onSearchChange={setSearchQuery} />

        <FlatList
          data={filteredAndSortedProducts}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          columnWrapperStyle={{ justifyContent: 'space-between' }}
          renderItem={({ item }) => <ProductCard product={item} onPreviewPress={handlePreviewPress} />}
          contentContainerStyle={styles.list}
        />

        <TouchableOpacity style={styles.sortButton} onPress={() => setModalVisible(true)}>
          <Icon name="filter" size={20} color="#fff" />
          <Text style={styles.sortButtonText}>Sırala</Text>
        </TouchableOpacity>

        <SortModal visible={modalVisible} onClose={() => setModalVisible(false)} onSort={setSortBy} currentSortBy={sortBy} />
        {renderCameraModal()}
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

export default App;

// ==========================================================
// 5. Stiller
// ==========================================================
const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f9fafb' 
  },

  list: { 
    paddingHorizontal: 16, 
    paddingBottom: 100 
  },

  searchContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#eee', 
    marginHorizontal: 16, 
    marginVertical: 10, 
    borderRadius: 8, 
    paddingHorizontal: 10 
  },
  searchIcon: { 
    marginRight: 6 
  },
  searchInput: { 
    flex: 1, 
    fontSize: 14, 
    color: '#000' 
  },

  card: { 
    width: '48%', 
    backgroundColor: '#fff', 
    borderRadius: 10, 
    marginBottom: 12, 
    overflow: 'hidden', 
    elevation: 2 
  },
  imageContainer: { 
    position: 'relative', 
    width: '100%', 
    aspectRatio: 3 / 4 
  },
  image: { 
    width: '100%', 
    height: '100%' 
  },
  shippingBadge: { 
    position: 'absolute', 
    bottom: 6, 
    left: 6, 
    backgroundColor: '#16a34a', 
    paddingHorizontal: 6, 
    paddingVertical: 2, 
    borderRadius: 4 
  },
  shippingText: { 
    color: '#fff', 
    fontSize: 10 
  },
  favoriteButton: { 
    position: 'absolute', 
    top: 6, 
    right: 6, 
    backgroundColor: 'rgba(255,255,255,0.8)', 
    padding: 6, 
    borderRadius: 20 
  },

  infoContainer: { 
    padding: 8, 
    alignItems: 'flex-start' 
  },
  brand: { 
    fontSize: 11, 
    color: '#777' 
  },
  name: { 
    fontSize: 13, 
    fontWeight: '500', 
    color: '#111', 
    marginTop: 2 
  },
  ratingRow: { 
    flexDirection: 'row', 
    alignItems: 'flex-start', 
    marginTop: 4 
  },
  ratingText: { 
    fontSize: 11, 
    color: '#555', 
    marginLeft: 2 
  },
  reviewText: { 
    fontSize: 10, 
    color: '#999', 
    marginLeft: 2 
  },
  priceRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    width: '100%', 
    alignItems: 'center', 
    marginTop: 4 
  },
  price: { 
    fontSize: 14, 
    fontWeight: 'bold', 
    color: '#111' 
  },
  previewButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#007AFF', 
    paddingVertical: 6, 
    paddingHorizontal: 12, 
    borderRadius: 20 
  },
  previewButtonText: { 
    color: '#fff', 
    fontSize: 13, 
    fontWeight: '600', 
    marginLeft: 6 
  },

  sortButton: { 
    position: 'absolute', 
    bottom: 30, 
    right: 20, 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#f97316', 
    paddingVertical: 10, 
    paddingHorizontal: 16, 
    borderRadius: 30, 
    elevation: 5 
  },
  sortButtonText: { 
    color: '#fff', 
    marginLeft: 8, 
    fontSize: 16, 
    fontWeight: '600' 
  },
  modalOverlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.3)', 
    justifyContent: 'flex-end' 
  },
  modalContent: { 
    backgroundColor: '#fff', 
    borderTopLeftRadius: 16, 
    borderTopRightRadius: 16, 
    padding: 20 
  },
  modalTitle: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    marginBottom: 10 
  },
  sortOption: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    paddingVertical: 10 
  },
  sortOptionActive: { 
    backgroundColor: '#fff7ed' 
  },
  sortOptionText: { 
    fontSize: 14, 
    color: '#333' 
  },

  cameraContainer: { 
    flex: 1, 
    backgroundColor: '#000' 
  },
  camera: { 
    flex: 1 
  },
  cameraControls: { 
    position: 'absolute', 
    top: 0, 
    left: 0, 
    right: 0, 
    padding: 20, 
    zIndex: 1 
  },
  closeButton: { 
    marginTop: 40, 
    alignSelf: 'flex-start', 
    backgroundColor: 'rgba(0,0,0,0.5)', 
    padding: 10, 
    borderRadius: 50 
  },
  capturedPhoto: { 
    flex: 1, 
    resizeMode: 'contain' 
  },
  cameraActionButtons: { 
    position: 'absolute', 
    bottom: 0, 
    left: 0, 
    right: 0, 
    backgroundColor: 'rgba(0,0,0,0.7)', 
    flexDirection: 'row', 
    justifyContent: 'space-around', 
    alignItems: 'center', 
    paddingVertical: 20, 
    paddingBottom: 40 
  },
  takePictureButton: { 
    width: 70, 
    height: 70, 
    borderRadius: 35, 
    borderWidth: 4, 
    borderColor: '#fff', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  cameraActionButton: { 
    flexDirection: 'column', 
    alignItems: 'center', 
    padding: 10 
  },
  cameraActionButtonText: { 
    color: '#fff', 
    fontSize: 12, 
    marginTop: 5, 
    fontWeight: '500' 
  }
});
