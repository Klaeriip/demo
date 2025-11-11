// App.tsx
import { createNativeStackNavigator, NativeStackScreenProps } from '@react-navigation/native-stack';
import { useRouter } from 'expo-router';
import React, { FC, useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import ProductDetailScreen from './productDetailScreen';

// ==========================================================
// 1. Tipler
// ==========================================================
type Product = {
  id: number;
  name: string;
  image: string;
};

type RootStackParamList = {
  Home: undefined;
  Detail: { product: Product };
};

type HomeScreenProps = NativeStackScreenProps<RootStackParamList, 'Home'>;

type ProductCardProps = {
  product: Product;
  onCardPress: () => void;
};

// ==========================================================
// 2. Örnek Ürünler
// ==========================================================
const PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'Pamuk Yorgan',
    image: 'https://p1-img-yatas.mncdn.com/mnresize/1100/940/YTS903877_d_image_1.jpg?v=1741013105128',
  },
  {
    id: 2,
    name: 'Handy Yastık',
    image: 'https://p1-img-yatas.mncdn.com/mnresize/1100/940/1212330_d_image_1.jpg?v=1753707911091',
  },
  {
    id: 3,
    name: "Canto & Silver 2'li Set",
    image: 'https://p1-img-yatas.mncdn.com/mnresize/1100/940/13460546_d_image_1.jpg?v=1746617712452',
  },
  {
    id: 4,
    name: 'Battaniye',
    image: 'https://p1-img-yatas.mncdn.com/mnresize/1100/940/13013675_d_image_1.jpg?v=1748444409143',
  },
  {
    id: 5,
    name: 'Komodin',
    image: 'https://p1-img-yatas.mncdn.com/mnresize/1100/940/13497405_d_image_1.jpg?v=1746443293077',
  },
];

// ==========================================================
// 3. Alt Bileşenler
// ==========================================================
const ProductCard: FC<ProductCardProps> = ({ product, onCardPress }) => (
  <TouchableOpacity style={styles.card} activeOpacity={0.8} onPress={onCardPress}>
    <View style={styles.imageContainer}>
      <Image source={{ uri: product.image }} style={styles.image} resizeMode="cover" />
    </View>
    <View style={styles.infoContainer}>
      <Text style={styles.name} numberOfLines={2}>
        {product.name}
      </Text>
    </View>
  </TouchableOpacity>
);

// ==========================================================
// 4. Ana Ekran (HomeScreen)
// ==========================================================
const HomeScreen: FC<HomeScreenProps> = () => {
  const [searchQuery, ] = useState('');
  const router = useRouter();

  const filteredProducts = useMemo(
    () => PRODUCTS.filter((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase())),
    [searchQuery]
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        columnWrapperStyle={{ justifyContent: 'space-between' }}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            onCardPress={() =>
              router.push({
                pathname: '/productDetailScreen',
                params: {
                  product: JSON.stringify(item),
                },
              })
            }
          />
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="search-outline" size={60} color="#ccc" />
            <Text style={styles.emptyText}>Aradığınız ürün bulunamadı</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

// ==========================================================
// 5. Ana Navigasyon
// ==========================================================
const Stack = createNativeStackNavigator<RootStackParamList>();

const App: FC = () => (
  <SafeAreaProvider>
    <Stack.Navigator>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen
        name="Detail"
        component={ProductDetailScreen}
        options={{ title: 'Ürün Detayı', headerBackTitle: 'Geri' }}
      />
    </Stack.Navigator>
  </SafeAreaProvider>
);

export default App;

// ==========================================================
// 6. Stiller
// ==========================================================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  list: { paddingHorizontal: 16, paddingBottom: 60 },

  card: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 10,
    marginBottom: 12,
    overflow: 'hidden',
    elevation: 2,
  },
  imageContainer: { width: '100%', aspectRatio: 3 / 4 },
  image: { width: '100%', height: '100%' },
  infoContainer: {
    padding: 8,
  },
  name: { fontSize: 13, fontWeight: '500', color: '#111', flex: 1 },

  emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 15, color: '#555', marginTop: 8 },
});
