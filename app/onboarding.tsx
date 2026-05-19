import React, { useState, useRef } from "react";
import { 
  StyleSheet, 
  View, 
  Text, 
  TouchableOpacity, 
  StatusBar, 
  Dimensions,
  ScrollView,
  NativeSyntheticEvent,
  NativeScrollEvent
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

const { width } = Dimensions.get("window");

const COLORS = {
  background: "#0B121F",
  card: "#161D2D",
  primary: "#2ECC71",
  text: "#FFFFFF",
  textSecondary: "#8B949E",
};

const SLIDES = [
  {
    id: 1,
    title: "Watch Ads, Earn Points",
    description: "Boost your vault balance by watching short videos anytime, anywhere. It's that simple.",
    icon: "play-circle",
  },
  {
    id: 2,
    title: "Daily Streaks & Bonuses",
    description: "Maintain your daily streak to unlock massive bonuses every week. Consistency pays off!",
    icon: "flash",
  },
  {
    id: 3,
    title: "Redeem Premium Rewards",
    description: "Convert your hard-earned points into real-world rewards and exclusive gift cards.",
    icon: "gift",
  },
];

export default function Onboarding() {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const xPos = event.nativeEvent.contentOffset.x;
    const index = Math.round(xPos / width);
    setActiveIndex(index);
  };

  const handleNext = () => {
    if (activeIndex < SLIDES.length - 1) {
      scrollViewRef.current?.scrollTo({
        x: (activeIndex + 1) * width,
        animated: true,
      });
    } else {
      router.push("/signup");
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push("/login")}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={styles.scrollView}
      >
        {SLIDES.map((slide, index) => (
          <View key={slide.id} style={styles.slide}>
            <Animated.View entering={FadeIn.delay(200)} style={styles.imageContainer}>
              <LinearGradient
                colors={["rgba(46, 204, 113, 0.15)", "transparent"]}
                style={styles.glow}
              />
              <View style={styles.iconBg}>
                <Ionicons name={slide.icon as any} size={100} color={COLORS.primary} />
              </View>
            </Animated.View>

            <View style={styles.textContainer}>
              <Text style={styles.title}>{slide.title}</Text>
              <Text style={styles.subtitle}>{slide.description}</Text>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.pagination}>
          {SLIDES.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                index === activeIndex ? styles.activeDot : styles.inactiveDot,
              ]}
            />
          ))}
        </View>

        <TouchableOpacity 
          style={styles.button}
          onPress={handleNext}
        >
          <LinearGradient
            colors={[COLORS.primary, "#27ae60"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.gradientButton}
          >
            <Text style={styles.buttonText}>
              {activeIndex === SLIDES.length - 1 ? "Get Started" : "Next"}
            </Text>
            <Ionicons 
              name={activeIndex === SLIDES.length - 1 ? "checkmark" : "arrow-forward"} 
              size={20} 
              color="#000" 
            />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    alignItems: "flex-end",
  },
  skipText: {
    color: COLORS.textSecondary,
    fontSize: 16,
    fontWeight: "bold",
  },
  scrollView: {
    flex: 1,
  },
  slide: {
    width,
    padding: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  imageContainer: {
    height: 300,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    marginBottom: 40,
  },
  iconBg: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(255, 255, 255, 0.03)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.05)",
  },
  glow: {
    position: "absolute",
    width: 250,
    height: 250,
    borderRadius: 125,
  },
  textContainer: {
    alignItems: "center",
  },
  title: {
    color: COLORS.text,
    fontSize: 32,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 15,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 16,
    textAlign: "center",
    lineHeight: 24,
    paddingHorizontal: 10,
  },
  footer: {
    padding: 30,
    paddingBottom: 40,
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 30,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  activeDot: {
    width: 24,
    backgroundColor: COLORS.primary,
  },
  inactiveDot: {
    width: 8,
    backgroundColor: "#2C3E50",
  },
  button: {
    borderRadius: 20,
    overflow: "hidden",
  },
  gradientButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 18,
  },
  buttonText: {
    color: "#000",
    fontSize: 18,
    fontWeight: "bold",
    marginRight: 10,
  },
});
