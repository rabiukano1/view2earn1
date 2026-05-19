import React, { useState } from "react";
import { 
  StyleSheet, 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Dimensions,
  Alert,
  ActivityIndicator
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown, FadeInRight } from "react-native-reanimated";
import { supabase } from "../lib/supabase";
import { useTheme } from "../context/ThemeContext";

const { width, height } = Dimensions.get("window");

export default function Login() {
  const router = useRouter();
  const { isDarkMode, colors } = useTheme();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [isFocused, setIsFocused] = useState<string | null>(null);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      router.replace("/dashboard");
    } catch (error: any) {
      Alert.alert("Login Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} />
      <View style={[styles.glowTop, { backgroundColor: `${colors.primary}10` }]} />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Animated.View entering={FadeInDown.delay(200)} style={styles.headerRow}>
            <TouchableOpacity style={[styles.backButton, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={() => router.back()}>
              <Ionicons name="chevron-back" size={24} color={colors.text} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push("/signup")}>
              <Text style={[styles.loginText, { color: colors.primary }]}>Sign Up</Text>
            </TouchableOpacity>
          </Animated.View>

          <View style={styles.content}>
            <Animated.View entering={FadeInDown.delay(400)}>
              <Text style={[styles.title, { color: colors.text }]}>Welcome <Text style={{ color: colors.primary, fontStyle: "italic" }}>Back</Text></Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Log in to access your rewards vault</Text>
            </Animated.View>

            <View style={styles.form}>
              <Animated.View entering={FadeInRight.delay(600)} style={[styles.inputWrapper, { backgroundColor: colors.card, borderColor: colors.border }, isFocused === "email" && { borderColor: colors.primary }]}>
                <Ionicons name="mail-outline" size={20} color={isFocused === "email" ? colors.primary : colors.textSecondary} />
                <TextInput style={[styles.input, { color: colors.text }]} placeholder="Email Address" placeholderTextColor={colors.textSecondary} autoCapitalize="none" value={email} onChangeText={setEmail} onFocus={() => setIsFocused("email")} onBlur={() => setIsFocused(null)} />
              </Animated.View>

              <Animated.View entering={FadeInRight.delay(800)} style={[styles.inputWrapper, { backgroundColor: colors.card, borderColor: colors.border }, isFocused === "password" && { borderColor: colors.primary }]}>
                <Ionicons name="lock-closed-outline" size={20} color={isFocused === "password" ? colors.primary : colors.textSecondary} />
                <TextInput style={[styles.input, { color: colors.text }]} placeholder="Password" placeholderTextColor={colors.textSecondary} secureTextEntry value={password} onChangeText={setPassword} onFocus={() => setIsFocused("password")} onBlur={() => setIsFocused(null)} />
              </Animated.View>

              <TouchableOpacity style={styles.forgotPassword}><Text style={[styles.forgotPasswordText, { color: colors.primary }]}>Forgot Password?</Text></TouchableOpacity>

              <Animated.View entering={FadeInDown.delay(1000)}>
                <TouchableOpacity style={styles.signupButton} onPress={handleLogin} disabled={loading}>
                  <LinearGradient colors={[colors.primary, colors.secondary]} style={styles.gradientButton} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                    {loading ? <ActivityIndicator color="#000" /> : <><Text style={styles.buttonText}>Log In</Text><View style={styles.buttonIcon}><Ionicons name="arrow-forward" size={20} color="#000" /></View></>}
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  glowTop: { position: "absolute", top: -height * 0.2, right: -width * 0.2, width: width, height: width, borderRadius: width / 2 },
  scrollContent: { flexGrow: 1, paddingHorizontal: 25, paddingTop: 10, paddingBottom: 40 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 60 },
  backButton: { width: 45, height: 45, borderRadius: 15, justifyContent: "center", alignItems: "center", borderWidth: 1 },
  loginText: { fontSize: 16, fontWeight: "bold" },
  content: { flex: 1 },
  title: { fontSize: 36, fontWeight: "900", marginBottom: 10 },
  subtitle: { fontSize: 16, lineHeight: 24, marginBottom: 40 },
  form: { marginBottom: 30 },
  inputWrapper: { flexDirection: "row", alignItems: "center", borderRadius: 20, paddingHorizontal: 20, height: 65, marginBottom: 15, borderWidth: 1 },
  input: { flex: 1, fontSize: 16, marginLeft: 15, fontWeight: "500" },
  forgotPassword: { alignSelf: "flex-end", marginBottom: 30 },
  forgotPasswordText: { fontSize: 14, fontWeight: "600" },
  signupButton: { borderRadius: 20, overflow: "hidden", elevation: 5 },
  gradientButton: { height: 65, flexDirection: "row", alignItems: "center", justifyContent: "center", position: "relative" },
  buttonText: { color: "#000", fontSize: 18, fontWeight: "bold" },
  buttonIcon: { position: "absolute", right: 20, width: 30, height: 30, borderRadius: 15, backgroundColor: "rgba(0, 0, 0, 0.1)", justifyContent: "center", alignItems: "center" },
});
