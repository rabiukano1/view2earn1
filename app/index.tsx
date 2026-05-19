import React, { useEffect } from "react";
import { StyleSheet, View, Text, StatusBar } from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn, SlideInDown } from "react-native-reanimated";

const COLORS = {
  background: "#0B121F",
  primary: "#2ECC71",
  text: "#FFFFFF",
};

export default function Splash() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace("/onboarding");
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
      <LinearGradient
        colors={[COLORS.background, "#161D2D"]}
        style={styles.gradient}
      >
        <Animated.View entering={FadeIn.delay(500).duration(1000)} style={styles.logoContainer}>
          <Text style={styles.logoText}>
            <Text style={{ fontStyle: "italic", fontWeight: "900", color: COLORS.primary }}>VIEW2EARN</Text>
          </Text>
          <Animated.Text entering={SlideInDown.delay(800)} style={styles.tagline}>
            Watch & Earn Premium
          </Animated.Text>
        </Animated.View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  gradient: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  logoContainer: {
    alignItems: "center",
  },
  logoText: {
    fontSize: 48,
    letterSpacing: 4,
    marginBottom: 10,
  },
  tagline: {
    color: "rgba(255, 255, 255, 0.6)",
    fontSize: 16,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
});
