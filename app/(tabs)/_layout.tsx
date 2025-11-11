import { Stack } from 'expo-router';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
  return (
    // SafeAreaProvider, uygulamanın en dışında olmalıdır
    <SafeAreaProvider>
      
      {/* Stack, sayfalar arası geçişi yönetir (geri butonu dahil) */}
      <Stack>
        
        {/* 1. Ana Sayfa (app/index.tsx) */}
        <Stack.Screen
          name="index" // Bu, app/index.tsx dosyasını temsil eder
          options={{ 
            title: 'Ürünler', // Ana sayfanın başlığı
          }}
        />
        
        {/* 2. Detay Sayfası (app/productDetailScreen.tsx) */}
        <Stack.Screen
          name="productDetailScreen" // app/productDetailScreen.tsx dosyasını temsil eder
          options={{
            title: 'Ürün Detayı', // Detay sayfasının başlığı
            headerBackTitle: 'Geri', // iOS için geri buton yazısı
            // headerShown: true (Bu varsayılandır, o yüzden yazmaya gerek yok)
          }}
        />
        
      </Stack>
    </SafeAreaProvider>
  );
}