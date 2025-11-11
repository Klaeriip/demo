// Dosya: app/productDetailScreen.tsx
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import { useLocalSearchParams } from 'expo-router';
import React, { FC, useRef, useState } from 'react';
import {
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';

type Product = {
  id: number;
  name: string;
  image: string;
};

const ProductDetailScreen: FC = () => {
  const params = useLocalSearchParams<{ product: string; capturedImageUri?: string }>();
  const [localCapturedImageUri, setLocalCapturedImageUri] = useState<string | null>(
    params.capturedImageUri || null
  );
  const [isChoiceModalVisible, setChoiceModalVisible] = useState(false);
  const [isCameraModalVisible, setCameraModalVisible] = useState(false);
  const [modalCaptureUri, setModalCaptureUri] = useState<string | null>(null);
  const cameraRef = useRef<CameraView>(null);
  const [captureMode, setCaptureMode] = useState<'camera' | 'gallery'>('camera');

  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [mediaLibraryPermission, requestMediaLibraryPermission] =
    MediaLibrary.usePermissions({ writeOnly: true });
  const [galleryPermission, requestGalleryPermission] =
    ImagePicker.useMediaLibraryPermissions();

  if (!params.product) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Ürün yüklenemedi.</Text>
      </SafeAreaView>
    );
  }

  const product: Product = JSON.parse(params.product);

  const handlePreviewPress = () => setChoiceModalVisible(true);

  const pickImageFromGallery = async () => {
    setChoiceModalVisible(false);
    setCaptureMode('gallery');

    if (galleryPermission?.status !== ImagePicker.PermissionStatus.GRANTED) {
      const { status } = await requestGalleryPermission();
      if (status !== ImagePicker.PermissionStatus.GRANTED) {
        alert('Galeriye erişmek için izin vermeniz gerekiyor.');
        return;
      }
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [3, 4],
      quality: 1,
    });

    if (!result.canceled) {
      setModalCaptureUri(result.assets[0].uri);
      setCameraModalVisible(true);
    }
  };

  const openCamera = async () => {
    setChoiceModalVisible(false);
    setCaptureMode('camera');

    if (cameraPermission?.status !== ImagePicker.PermissionStatus.GRANTED) {
      const { status } = await requestCameraPermission();
      if (status !== 'granted') return alert('Kamerayı kullanmak için izin vermeniz gerekiyor.');
    }

    if (mediaLibraryPermission?.status !== ImagePicker.PermissionStatus.GRANTED) {
      const { status } = await requestMediaLibraryPermission(true);
      if (status !== 'granted')
        alert('Fotoğrafları kaydetmek için izin vermelisiniz (isteğe bağlı).');
    }

    setModalCaptureUri(null);
    setCameraModalVisible(true);
  };

  const takePicture = async () => {
    if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync();
      if (photo) setModalCaptureUri(photo.uri);
    }
  };

  const savePhoto = async () => {
    if (modalCaptureUri && mediaLibraryPermission?.granted) {
      try {
        await MediaLibrary.saveToLibraryAsync(modalCaptureUri);
        alert('Fotoğraf galeriye kaydedildi!');
      } catch (err) {
        console.error('Fotoğraf kaydetme hatası:', err);
        alert('Fotoğraf kaydedilemedi.');
      }
    }
  };

  const usePhoto = () => {
    if (modalCaptureUri) {
      setLocalCapturedImageUri(modalCaptureUri);
      setCameraModalVisible(false);
      setModalCaptureUri(null);
    }
  };

  const renderChoiceModal = () => (
    <Modal
      visible={isChoiceModalVisible}
      transparent
      animationType="slide"
      onRequestClose={() => setChoiceModalVisible(false)}
    >
      <TouchableOpacity
        style={styles.modalOverlay}
        onPress={() => setChoiceModalVisible(false)}
        activeOpacity={1}
      >
        <View style={styles.choiceModalContent}>
          <Text style={styles.choiceModalTitle}>Fotoğraf Yükle</Text>
          <TouchableOpacity style={styles.choiceModalButton} onPress={openCamera}>
            <Icon name="camera-outline" size={22} color="#007AFF" />
            <Text style={styles.choiceModalButtonText}>Kamerayı Aç</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.choiceModalButton} onPress={pickImageFromGallery}>
            <Icon name="image-outline" size={22} color="#007AFF" />
            <Text style={styles.choiceModalButtonText}>Galeriden Seç</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.choiceModalButton, { borderBottomWidth: 0, marginTop: 10 }]}
            onPress={() => setChoiceModalVisible(false)}
          >
            <Text style={[styles.choiceModalButtonText, { color: '#E33E3E' }]}>İptal</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );

  const renderCameraModal = () => (
    <Modal
      visible={isCameraModalVisible}
      animationType="slide"
      onRequestClose={() => {
        setCameraModalVisible(false);
        setModalCaptureUri(null);
      }}
    >
      <View style={styles.cameraContainer}>
        {modalCaptureUri ? (
          <Image source={{ uri: modalCaptureUri }} style={styles.capturedPhoto} />
        ) : (
          <CameraView style={styles.camera} ref={cameraRef} facing="back">
            <View style={styles.cameraControls}>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => {
                  setCameraModalVisible(false);
                  setModalCaptureUri(null);
                }}
              >
                <Icon name="close" size={30} color="#fff" />
              </TouchableOpacity>
            </View>
          </CameraView>
        )}

        <View style={styles.cameraActionButtons}>
          {modalCaptureUri ? (
            <>
              <TouchableOpacity
                style={styles.cameraActionButton}
                onPress={() => {
                  if (captureMode === 'camera') {
                    setModalCaptureUri(null);
                  } else {
                    setCameraModalVisible(false);
                    setModalCaptureUri(null);
                    pickImageFromGallery();
                  }
                }}
              >
                <Icon name="camera-reverse-outline" size={24} color="#fff" />
                <Text style={styles.cameraActionButtonText}>
                  {captureMode === 'camera' ? 'Tekrar Çek' : 'Tekrar Seç'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.cameraActionButton} onPress={savePhoto}>
                <Icon name="save-outline" size={24} color="#fff" />
                <Text style={styles.cameraActionButtonText}>Kaydet</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.cameraActionButton} onPress={usePhoto}>
                <Icon name="checkmark-circle-outline" size={24} color="#fff" />
                <Text style={styles.cameraActionButtonText}>Onayla</Text>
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
    <>
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.imagesWrapper}>
            <View style={styles.imageColumn}>
              <Text style={styles.columnTitle}>Ürün Fotoğrafı</Text>
              <Image source={{ uri: product.image }} style={styles.displayImage} resizeMode="cover" />
            </View>

            <View style={styles.imageColumn}>
              <Text style={styles.columnTitle}>Sizin Fotoğrafınız</Text>
              {localCapturedImageUri ? (
                <Image
                  source={{ uri: localCapturedImageUri }}
                  style={styles.displayImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={[styles.displayImage, styles.placeholder]}>
                  <Icon name="image-outline" size={40} color="#999" />
                  <Text style={styles.placeholderText}>Fotoğraf Yok</Text>
                </View>
              )}
            </View>
          </View>

          <View style={styles.mergeSection}>
            <Text style={styles.mergeTitle}>Birleştirme Alanı</Text>
            <View style={styles.mergePreviewBox}>
              <Icon name="git-merge-outline" size={30} color="#f97316" />
              <Text style={styles.mergePreviewText}>Birleştirilmiş Sonuç (Tasarım)</Text>
            </View>
            <TouchableOpacity style={styles.mergeButton}>
              <Text style={styles.mergeButtonText}>Birleştir</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.productInfoSection}>
          </View>
        </ScrollView>

        <TouchableOpacity style={styles.floatingPreviewButton} onPress={handlePreviewPress}>
          <Icon name="camera-outline" size={20} color="#fff" />
          <Text style={styles.floatingPreviewButtonText}>Fotoğraf Yükle</Text>
        </TouchableOpacity>
      </SafeAreaView>

      {renderCameraModal()}
      {renderChoiceModal()}
    </>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  choiceModalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
  },
  choiceModalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
  },
  choiceModalButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  choiceModalButtonText: {
    fontSize: 17,
    color: '#007AFF',
    marginLeft: 16,
  },
  container: { flex: 1, backgroundColor: '#f9fafb' },
  scrollContent: { padding: 16, paddingBottom: 120 },
  errorText: { textAlign: 'center', marginTop: 50, fontSize: 16, color: '#555' },
  imagesWrapper: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  imageColumn: { width: '48%' },
  columnTitle: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 8, textAlign: 'center' },
  displayImage: { width: '100%', aspectRatio: 3 / 4, borderRadius: 10, backgroundColor: '#eee' },
  placeholder: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ddd',
    borderStyle: 'dashed',
  },
  placeholderText: { color: '#999', marginTop: 8, fontSize: 12 },
  mergeSection: {
    borderTopWidth: 1,
    borderColor: '#eee',
    paddingVertical: 24,
    padding: 16,
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  mergeTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
  mergePreviewBox: {
    width: '90%',
    aspectRatio: 16 / 9,
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#ddd',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  mergePreviewText: { color: '#999', marginTop: 10, fontSize: 14 },
  mergeButton: {
    backgroundColor: '#f97316',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 30,
  },
  mergeButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  productInfoSection: { marginTop: 24 },
  productInfoTitle: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', color: '#333' },
  floatingPreviewButton: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 30,
  },
  floatingPreviewButtonText: { color: '#fff', fontSize: 16, marginLeft: 8 },
  cameraContainer: { flex: 1, backgroundColor: '#000' },
  camera: { flex: 1 },
  cameraControls: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    padding: 20,
  },
  closeButton: {
    marginTop: 40,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 10,
    borderRadius: 50,
  },
  capturedPhoto: { flex: 1, resizeMode: 'contain' },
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
  },
  takePictureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 4,
    borderColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraActionButton: { flexDirection: 'column', alignItems: 'center', padding: 10 },
  cameraActionButtonText: { color: '#fff', fontSize: 12, marginTop: 5, fontWeight: '500' },
});

export default ProductDetailScreen;
