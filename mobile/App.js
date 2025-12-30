import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TextInput, Button, Image, Platform, Animated, Dimensions } from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';

// Helper for error boundary
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.log('App Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: 'red', fontSize: 20 }}>Something went wrong.</Text>
          <Text>{this.state.error?.toString()}</Text>
        </View>
      );
    }

    return this.props.children;
  }
}

// Get portal URL from environment variables with fallback
const PORTAL_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_PORTAL_URL ||
  process.env.EXPO_PUBLIC_PORTAL_URL ||
  "http://localhost:3000";

function MainApp() {
  const [uid, setUid] = useState(null);
  const [inputUid, setInputUid] = useState("");
  const [playlist, setPlaylist] = useState([]);
  const [config, setConfig] = useState({ loop: true, scaling: 'cover', transition: 'none', audioEnabled: false });
  const [currentIndex, setCurrentIndex] = useState(0);
  const [status, setStatus] = useState("Checking ID...");
  const videoRef = useRef(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Logging Hook
  useEffect(() => {
    if (playlist && playlist.length > 0) {
      const item = playlist[currentIndex];
      if (item) {
        const url = item.url.startsWith('http') ? item.url : `${PORTAL_URL}${item.url.startsWith('/') ? '' : '/'}${item.url}`;
        console.log(`Playing item ${currentIndex + 1}/${playlist.length}: [${item.type}] ${url}`);
      }
    }
  }, [currentIndex, playlist]);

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
      let storedUid;
      if (Platform.OS === 'web') {
        storedUid = localStorage.getItem('device_uid');
      } else {
        storedUid = await SecureStore.getItemAsync('device_uid');
      }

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
      if (Platform.OS === 'web') {
        localStorage.setItem('device_uid', inputUid);
      } else {
        await SecureStore.setItemAsync('device_uid', inputUid);
      }
      setUid(inputUid);
    }
  };

  const pollUI = async () => {
    if (!uid) return;
    try {
      const res = await fetch(`${PORTAL_URL}/api/device/poll?uid=${uid}`);
      if (res.ok) {
        const data = await res.json();
        // Check if playlist changed or config changed
        if (data.playlist && (JSON.stringify(data.playlist) !== JSON.stringify(playlist) || JSON.stringify(data.config) !== JSON.stringify(config))) {
          console.log("New content/config received", data);
          setPlaylist(data.playlist || []);
          if (data.config) setConfig(data.config);
          // Removed forced reset of currentIndex to prevent restarting playback loop
        }
      }
    } catch (e) {
      console.log("Poll error", e);
    }
  };

  const handleNextMedia = () => {
    if (playlist.length === 0) return;

    if (currentIndex < playlist.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      if (config.loop) {
        setCurrentIndex(0);
      } else {
        console.log("End of playlist, no loop.");
      }
    }
  };

  // Timer for content rotation
  useEffect(() => {
    if (!playlist || playlist.length === 0) return;

    if (playlist.length === 1 && playlist[0].type === 'video') {
      return;
    }

    const currentItem = playlist[currentIndex];

    if (currentItem && currentItem.type === 'image') {
      // Fade In
      if (config.transition === 'fade') {
        fadeAnim.setValue(0);
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true, // Native driver optional for web but checking
        }).start();
      } else {
        fadeAnim.setValue(1);
      }

      const timer = setTimeout(() => {
        handleNextMedia();
      }, (currentItem.duration || 10) * 1000);
      return () => clearTimeout(timer);
    }
  }, [currentIndex, playlist, config]);

  const windowWidth = Dimensions.get('window').width;
  const windowHeight = Dimensions.get('window').height;

  const resetRegistration = async () => {
    if (Platform.OS === 'web') {
      localStorage.removeItem('device_uid');
    } else {
      await SecureStore.deleteItemAsync('device_uid');
    }
    setUid(null);
    setPlaylist([]);
    setStatus("Reset complete. Please pair again.");
  };

  if (!uid) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>StreamAd Device Registration</Text>
        <Text style={styles.label}>Enter Device UID (Pairing Code):</Text>
        <TextInput
          style={styles.input}
          value={inputUid}
          onChangeText={setInputUid}
          placeholder="Enter UID Code (e.g. 1001)"
        />
        <Button title="Register Device" onPress={register} />
        <Text style={styles.status}>{status}</Text>
      </View>
    );
  }

  if (!playlist || playlist.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Waiting for Content...</Text>
        <Text style={{ fontSize: 18, marginBottom: 10 }}>Device Linked: {uid}</Text>
        <Text style={{ textAlign: 'center', marginBottom: 20 }}>
          Go to the Portal to create this device and assign a playlist.
        </Text>
        <Button title="Check Again" onPress={pollUI} />
        <View style={{ marginTop: 20 }}>
          <Button title="Unpair / Reset Device" onPress={resetRegistration} color="red" />
        </View>
      </View>
    );
  }

  const currentItem = playlist[currentIndex];

  const getMediaUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return `${PORTAL_URL}${url.startsWith('/') ? '' : '/'}${url}`;
  };

  const mediaUrl = currentItem ? getMediaUrl(currentItem.url) : '';

  if (!currentItem) return <View style={styles.container}><Text>Loading item...</Text></View>;

  const resizeMode = config.scaling === 'contain' ? ResizeMode.CONTAIN : ResizeMode.COVER;

  return (
    <View style={{ width: windowWidth, height: windowHeight, backgroundColor: 'black' }}>
      {currentItem.type === 'image' && (
        <Animated.Image
          source={{ uri: mediaUrl }}
          style={{ width: '100%', height: '100%', opacity: fadeAnim }}
          resizeMode={config.scaling === 'contain' ? 'contain' : 'cover'}
          onError={(e) => console.log("Image Load Error:", mediaUrl, e.nativeEvent.error)}
        />
      )}
      {currentItem.type === 'video' && (
        <Video
          ref={videoRef}
          style={{ width: '100%', height: '100%' }}
          source={{ uri: mediaUrl }}
          resizeMode={resizeMode}
          shouldPlay
          isLooping={config.loop}
          isMuted={!config.audioEnabled}
          onError={(e) => console.log("Video Load Error:", mediaUrl, e)}
          onPlaybackStatusUpdate={status => {
            if (status.didJustFinish) {
              handleNextMedia();
            }
          }}
        />
      )}
      {/* Debug Overlay */}
      <View style={{ position: 'absolute', bottom: 10, right: 10, backgroundColor: 'rgba(0,0,0,0.5)', padding: 5 }}>
        <Text style={{ color: 'white', fontSize: 10 }}>
          {currentIndex + 1}/{playlist.length} | {config.scaling} | {config.transition} | Loop: {config.loop ? 'Y' : 'N'}
        </Text>
      </View>
    </View>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MainApp />
    </ErrorBoundary>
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
  status: {
    marginTop: 20,
    color: 'gray'
  }
});
