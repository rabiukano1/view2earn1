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

const { width, height } = Dimensions.get("window");

const COLORS = {
  background: "#070B14",
  card: "rgba(22, 29, 45, 0.7)",
  primary: "#2ECC71",
  secondary: "#00E676",
  text: "#FFFFFF",
  textSecondary: "#8B949E",
  border: "rgba(255, 255, 255, 0.1)",
};

export default function Signup() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [isFocused, setIsFocused] = useState<string | null>(null);

  const handleSignup = async () => {
    if (!email || !password || !fullName) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }
    setLoading(true);
    try {
      // 1. Generate a Simplified Unique ID (Just 6 characters, no prefix)
      const v2eId = Math.random().toString(36).substring(2, 8).toUpperCase();

      // 2. Sign up with atomic metadata
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { 
            full_name: fullName,
            v2e_id: v2eId, // NEW: No prefix
            balance: 50,
            streak: 1,
            referrals: 0,
            last_checkin: new Date().toISOString().split('T')[0]
          }
        }
      });

      if (error) throw error;

      if (data?.session) {
        Alert.alert(
          "Welcome to VIEW2EARN!",
          `Account created! Your unique transfer ID is ${v2eId}.`,
          [{ text: "Let's Go!", onPress: () => router.replace("/dashboard") }]
        );
      } else {
        Alert.alert(
          "Check Your Email",
          "We sent a confirmation link to your email. Please verify to start earning!",
          [{ text: "OK", onPress: () => router.replace("/login") }]
        );
      }
    } catch (error: any) {
      Alert.alert("Signup Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" />
      <View style={styles.glowTop} />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Animated.View entering={FadeInDown.delay(200)} style={styles.headerRow}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <Ionicons name="chevron-back" size={24} color={COLORS.text} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push("/login")}>
              <Text style={styles.loginText}>Log In</Text>
            </TouchableOpacity>
          </Animated.View>

          <View style={styles.content}>
            <Animated.View entering={FadeInDown.delay(400)}>
              <Text style={styles.title}>Welcome <Text style={{ color: COLORS.primary, fontStyle: "italic" }}>to VIEW2EARN</Text></Text>
              <Text style={styles.subtitle}>Create an account to start earning rewards</Text>
            </Animated.View>

            <View style={styles.form}>
              <Animated.View entering={FadeInRight.delay(600)} style={[
                styles.inputWrapper, 
                isFocused === 'name' && { borderColor: COLORS.primary }
              ]}>
                <Ionicons name="person-outline" size={20} color={isFocused === 'name' ? COLORS.primary : COLORS.textSecondary} />
                <TextInput 
                  style={styles.input}
                  placeholder="Full Name"
                  placeholderTextColor={COLORS.textSecondary}
                  value={fullName}
                  onChangeText={setFullName}
                  onFocus={() => setIsFocused('name')}
                  onBlur={() => setIsFocused(null)}
                />
              </Animated.View>

              <Animated.View entering={FadeInRight.delay(700)} style={[
                styles.inputWrapper, 
                isFocused === 'email' && { borderColor: COLORS.primary }
              ]}>
                <Ionicons name="mail-outline" size={20} color={isFocused === 'email' ? COLORS.primary : COLORS.textSecondary} />
                <TextInput 
                  style={styles.input}
                  placeholder="Email Address"
                  placeholderTextColor={COLORS.textSecondary}
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                  onFocus={() => setIsFocused('email')}
                  onBlur={() => setIsFocused(null)}
                />
              </Animated.View>

              <Animated.View entering={FadeInRight.delay(800)} style={[
                styles.inputWrapper, 
                isFocused === 'password' && { borderColor: COLORS.primary }
              ]}>
                <Ionicons name="lock-closed-outline" size={20} color={isFocused === 'password' ? COLORS.primary : COLORS.textSecondary} />
                <TextInput 
                  style={styles.input}
                  placeholder="Password"
                  placeholderTextColor={COLORS.textSecondary}
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                  onFocus={() => setIsFocused('password')}
                  onBlur={() => setIsFocused(null)}
                />
              </Animated.View>

              <Animated.View entering={FadeInDown.delay(1000)}>
                <TouchableOpacity style={styles.signupButton} onPress={handleSignup} disabled={loading}>
                  <LinearGradient
                    colors={[COLORS.primary, COLORS.secondary]}
                    style={styles.gradientButton}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    {loading ? (
                      <ActivityIndicator color="#000" />
                    ) : (
                      <>
                        <Text style={styles.buttonText}>Get Started</Text>
                        <View style={styles.buttonIcon}>
                          <Ionicons name="arrow-forward" size={20} color="#000" />
                        </View>
                      </>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>By signing up, you agree to our </Text>
              <TouchableOpacity><Text style={styles.link}>Terms & Privacy</Text></TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  glowTop: {
    position: "absolute",
    top: -height * 0.2,
    right: -width * 0.2,
    width: width,
    height: width,
    borderRadius: width / 2,
    backgroundColor: "rgba(46, 204, 113, 0.1)",
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 25,
    paddingTop: 10,
    paddingBottom: 40,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 60,
  },
  backButton: {
    width: 45,
    height: 45,
    borderRadius: 15,
    backgroundColor: COLORS.card,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  loginText: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: "bold",
  },
  content: {
    flex: 1,
  },
  title: {
    color: COLORS.text,
    fontSize: 36,
    fontWeight: "900",
    marginBottom: 10,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 40,
  },
  form: {
    marginBottom: 30,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.card,
    borderRadius: 20,
    paddingHorizontal: 20,
    height: 65,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  input: {
    flex: 1,
    color: COLORS.text,
    fontSize: 16,
    marginLeft: 15,
    fontWeight: "500",
  },
  signupButton: {
    marginTop: 20,
    borderRadius: 20,
    overflow: "hidden",
    elevation: 5,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  gradientButton: {
    height: 65,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  buttonText: {
    color: "#000",
    fontSize: 18,
    fontWeight: "bold",
  },
  buttonIcon: {
    position: "absolute",
    right: 20,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(0, 0, 0, 0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  footer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginTop: "auto",
  },
  footerText: {
    color: COLORS.textSecondary,
    fontSize: 13,
  },
  link: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "600",
  },
});
