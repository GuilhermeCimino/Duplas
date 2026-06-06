import { CameraView, useCameraPermissions } from "expo-camera";
import React, { useRef, useState, useEffect } from "react";
import { ActivityIndicator, Alert, Button, StyleSheet, View, Text, Image } from "react-native";

const TirarFoto = ({ setFotoVariavel, fotoAtual }) => {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef(null);
  const [fotoLocal, setFotoLocal] = useState(null); 

  // 🌟 NOVIDADE: Monitora se a foto global foi resetada no App.js
  useEffect(() => {
    if (!fotoAtual) {
      setFotoLocal(null); // Limpa a imagem travada e reabre a câmera ao vivo
    } else if (fotoAtual && fotoAtual !== fotoLocal) {
      setFotoLocal(fotoAtual); // Carrega a foto caso seja uma edição
    }
  }, [fotoAtual]);

  async function tirarFoto() {
    if (cameraRef.current) {
      try {
        const options = { quality: 0.1, base64: true };
        const photo = await cameraRef.current.takePictureAsync(options);

        if (photo.base64) {
          const base64Completo = "data:image/jpeg;base64," + photo.base64;
          setFotoLocal(base64Completo);   
          setFotoVariavel(base64Completo); 
          Alert.alert("Sucesso!", "Foto capturada com sucesso!");
        }
      } catch (err) {
        Alert.alert("Erro", "Não foi possível tirar a foto.");
      }
    }
  }

  function tirarOutra() {
    setFotoLocal(null);
    setFotoVariavel(""); 
  }

  if (!permission) return <ActivityIndicator size="large" style={{ margin: 20 }} />;
  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={{ textAlign: 'center', marginBottom: 10 }}>Precisamos de permissão para a câmera.</Text>
        <Button onPress={requestPermission} title="Habilitar Câmera" />
      </View>
    );
  }

  return (
    <View style={styles.box}>
      {fotoLocal ? (
        <View style={{ flex: 1 }}>
          <Image source={{ uri: fotoLocal }} style={{ flex: 1 }} />
          <Button onPress={tirarOutra} title="TIRAR OUTRA FOTO" color="#e67e22" />
        </View>
      ) : (
        <View style={{ flex: 1 }}>
          <CameraView style={{ flex: 1 }} facing="back" ref={cameraRef} />
          <Button onPress={tirarFoto} title="CLIQUE AQUI PARA TIRAR FOTO" color="#007AFF" />
        </View>
      )}
    </View>
  );
};

export default TirarFoto;

const styles = StyleSheet.create({
  box: { height: 230, borderRadius: 10, overflow: "hidden", marginBottom: 15, backgroundColor: "#000" },
  center: { padding: 20, alignItems: 'center' }
});