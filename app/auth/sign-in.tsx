import { useDisableBack } from '@/hooks/useDisableBack';
import { useRouter } from 'expo-router';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useDispatch } from 'react-redux';
import { useGoogleAuth } from '../../services/googleAuth';
import { sendLocalNotification } from '../../services/notificationService';
import { setUser } from '../../store/features/user/userSlice';

export default function SignIn() {
  const dispatch = useDispatch();
  const router = useRouter();
  const { handleGoogleSignIn } = useGoogleAuth();

  useDisableBack(true);

  const onGoogleLogin = async () => {
    const user = await handleGoogleSignIn();
    if (user) {
      dispatch(setUser(user));
      await sendLocalNotification('Welcome', `Hello ${user.name}! 👋`);
      router.replace('/');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to StorySama</Text>
      <TouchableOpacity onPress={onGoogleLogin} style={styles.button}>
        <Image
          source={{ uri: 'https://img.icons8.com/color/48/google-logo.png' }}
          style={styles.icon}
        />
        <Text style={styles.text}>Continue with Google</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0B1E3F' },
  title: { color: 'white', fontSize: 24, marginBottom: 40 },
  button: { flexDirection: 'row', backgroundColor: '#fff', padding: 12, borderRadius: 8, alignItems: 'center' },
  icon: { width: 24, height: 24, marginRight: 10 },
  text: { color: '#333', fontWeight: '600', fontSize: 16 },
});
