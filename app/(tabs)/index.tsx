import { useRouter } from 'expo-router';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

export default function HomeTab() {
  const router = useRouter();

  return (
    <View style={{ flex:1, justifyContent:'center', alignItems:'center' }}>
      <Text style={{ fontSize:24, marginBottom:20 }}>LeroVerso</Text>
      <TouchableOpacity
        onPress={() => router.push('/categorias')}
        style={{ backgroundColor:'blue', padding:10, borderRadius:5 }}
      >
        <Text style={{ color:'white' }}>Começar</Text>
      </TouchableOpacity>
    </View>
  );
}
