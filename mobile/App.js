import { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TextInput, Button, Image, Dimensions } from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import * as SecureStore from 'expo-secure-store';

const PORTAL_URL = "http://192.168.1.XX:3000"; // REPLACE WITH YOUR LOCAL IP or PRODUCTION URL
// Note: Android Emulator cannot access localhost:3000 directly usually, needs 10.0.2.2.
// But valid LAN IP is safer for real device testing.

export default function App() {
  const [uid, setUid] = useState(null);
  const [inputUid, setInputUid] = useState("");
  const [playlist, setPlaylist] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [status, setStatus] = useState("Checking ID...");
  const videoRef = useRef(null);

  useEffect(() => {
    checkRegistration();
  }, []);

  useEffect(() => {
    let pollInterval;
    if (uid) {
      pollUI();
      pollInterval = setInterval(pollUI, 30000); // Poll every 30s
    }
    return () => clearInterval(pollInterval);
  }, [uid]);

  const checkRegistration = async () => {
    try {
      const storedUid = await SecureStore.getItemAsync('device_uid');
      if (storedUid) {
        setUid(storedUid);
        setStatus("Device Paired: " + storedUid);
      } else {
        setStatus("Not Registered");
      }
    } catch (e) {
      console.log(e);
    }
  };

  const register = async () => {
    if (inputUid.length > 0) {
      await SecureStore.setItemAsync('device_uid', inputUid);
      setUid(inputUid);
    }
  };

  const pollUI = async () => {
    if (!uid) return;
    try {
      // Use 10.0.2.2 for Android Emulator if running locally on same machine
      // Or use local IP.
      // For this code artifact, we assume user configures URL.
      const res = await fetch(`${PORTAL_URL}/api/device/poll?uid=${uid}`);
      if (res.ok) {
        const data = await res.json();
        if (data.playlist && JSON.stringify(data.playlist) !== JSON.stringify(playlist)) {
          console.log("New playlist received", data.playlist);
          setPlaylist(data.playlist);
          setCurrentIndex(0);
        }
      }
    } catch (e) {
      console.log("Poll error", e);
    }
  };

  const handleNextMedia = () => {
    setCurrentIndex((prev) => (prev + 1) % playlist.length);
  };

  // Effect to handle duration for images
  useEffect(() => {
    if (playlist.length === 0) return;
    const currentItem = playlist[currentIndex];

    if (currentItem.type === 'image') {
      const timer = setTimeout(() => {
        handleNextMedia();
      }, currentItem.duration * 1000);
      return () => clearTimeout(timer);
    }
  }, [currentIndex, playlist]);


  if (!uid) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>StreamAd TV Signage</Text>
        <Text style={styles.label}>Enter Device UID (Pairing Code):</Text>
        <TextInput
          style={styles.input}
          value={inputUid}
          onChangeText={setInputUid}
          placeholder="e.g. 123456"
        />
        <Button title="Register Device" onPress={register} />
      </View>
    );
  }

  if (playlist.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Waiting for Content...</Text>
        <Text style={styles.label}>Device ID: {uid}</Text>
      </View>
    );
  }

  const currentItem = playlist[currentIndex];
  // Construct full URL.
  // We need to ensure PORTAL_URL and item.url are joined correctly.
  const mediaUrl = `${PORTAL_URL}${currentItem.url}`;

  return (
    <View style={styles.fullScreen}>
      {currentItem.type === 'image' ? (
        <Image
          source={{ uri: mediaUrl }}
          style={styles.fullScreen}
          resizeMode="cover"
        />
      ) : (
        <Video
          ref={videoRef}
          style={styles.fullScreen}
          source={{ uri: mediaUrl }}
          useNativeControls={false}
          resizeMode={ResizeMode.COVER}
          isLooping={false}
          shouldPlay
          onPlaybackStatusUpdate={status => {
            if (status.didJustFinish) {
              handleNextMedia();
            }
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20
  },
  label: {
    fontSize: 16,
    marginBottom: 10
  },
  input: {
    width: '80%',
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    marginBottom: 20,
    fontSize: 18,
    textAlign: 'center'
  },
  fullScreen: {
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
    backgroundColor: 'black'
  }
});
