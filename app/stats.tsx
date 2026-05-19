import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown, FadeInUp, useAnimatedStyle, withTiming, withDelay } from "react-native-reanimated";
import { supabase } from "../lib/supabase";
import { useTheme } from "../context/ThemeContext";

const { width } = Dimensions.get("window");

const DATA = [
  { day: "Mon", value: 120 },
  { day: "Tue", value: 450 },
  { day: "Wed", value: 300 },
  { day: "Thu", value: 600 },
  { day: "Fri", value: 200 },
  { day: "Sat", value: 800 },
  { day: "Sun", value: 500 },
];

const MAX_VAL = Math.max(...DATA.map(d => d.value));

export default function Stats() {
  const router = useRouter();
  const { isDarkMode, colors } = useTheme();
  
  const [loading, setLoading] = useState(true);
  const [totalPoints, setTotalPoints] = useState(0);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setTotalPoints(user.user_metadata?.balance || 0);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const Bar = ({ value, label, delay }: any) => {
    const barHeight = (value / MAX_VAL) * 150;
    const animatedStyle = useAnimatedStyle(() => ({
      height: withDelay(delay, withTiming(barHeight, { duration: 1000 })),
    }));

    return (
      <View style={styles.barWrapper}>
        <Animated.View style={[styles.bar, { backgroundColor: colors.primary }, animatedStyle]}>
          <LinearGradient colors={[colors.primary, colors.secondary]} style={styles.barGradient} />
        </Animated.View>
        <Text style={[styles.barLabel, { color: colors.textSecondary }]}>{label}</Text>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, justifyContent: "center" }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} />
      
      <View style={styles.header}>
        <TouchableOpacity style={[styles.backButton, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Analytics</Text>
        <View style={{ width: 42 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.delay(200)} style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>TOTAL REWARDS EARNED</Text>
          <Text style={[styles.summaryValue, { color: colors.text }]}>{totalPoints.toLocaleString()} <Text style={{ fontSize: 18, color: colors.primary }}>PTS</Text></Text>
          <View style={styles.summaryFooter}>
            <Ionicons name="trending-up" size={16} color={colors.primary} />
            <Text style={[styles.summaryTrend, { color: colors.primary }]}>+12% from last week</Text>
          </View>
        </Animated.View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Weekly Overview</Text>
        <View style={[styles.chartCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.chartArea}>
            {DATA.map((item, i) => (
              <Bar key={item.day} value={item.value} label={item.day} delay={i * 100} />
            ))}
          </View>
        </View>

        <View style={styles.grid}>
          <Animated.View entering={FadeInUp.delay(600)} style={[styles.gridBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.iconCircle, { backgroundColor: "rgba(52, 152, 219, 0.1)" }]}>
              <Ionicons name="play-circle" size={20} color="#3498DB" />
            </View>
            <Text style={[styles.gridValue, { color: colors.text }]}>142</Text>
            <Text style={[styles.gridLabel, { color: colors.textSecondary }]}>Ads Watched</Text>
          </Animated.View>
          
          <Animated.View entering={FadeInUp.delay(700)} style={[styles.gridBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.iconCircle, { backgroundColor: "rgba(241, 196, 15, 0.1)" }]}>
              <Ionicons name="time" size={20} color="#F1C40F" />
            </View>
            <Text style={[styles.gridValue, { color: colors.text }]}>42h</Text>
            <Text style={[styles.gridLabel, { color: colors.textSecondary }]}>Total Time</Text>
          </Animated.View>
        </View>

        <View style={[styles.infoBox, { backgroundColor: `${colors.primary}05`, borderColor: `${colors.primary}15` }]}>
          <Ionicons name="flash-outline" size={20} color={colors.primary} />
          <Text style={[styles.infoText, { color: `${colors.text}60` }]}>
            Consistency is key! Keep watching daily to increase your multiplier.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingTop: 10, paddingBottom: 20 },
  headerTitle: { fontSize: 20, fontWeight: "bold" },
  backButton: { width: 42, height: 42, borderRadius: 12, justifyContent: "center", alignItems: "center", borderWidth: 1 },
  scrollContent: { padding: 20 },
  summaryCard: { padding: 25, borderRadius: 30, marginBottom: 30, borderWidth: 1 },
  summaryLabel: { fontSize: 12, fontWeight: "bold", letterSpacing: 1.5, marginBottom: 10 },
  summaryValue: { fontSize: 36, fontWeight: "900" },
  summaryFooter: { flexDirection: "row", alignItems: "center", marginTop: 15 },
  summaryTrend: { fontSize: 13, fontWeight: "bold", marginLeft: 6 },
  sectionTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 20 },
  chartCard: { padding: 25, borderRadius: 30, marginBottom: 25, borderWidth: 1 },
  chartArea: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", height: 180 },
  barWrapper: { alignItems: "center", width: (width - 120) / 7 },
  bar: { width: 12, borderRadius: 6, overflow: "hidden" },
  barGradient: { flex: 1 },
  barLabel: { fontSize: 10, marginTop: 10, fontWeight: "bold" },
  grid: { flexDirection: "row", justifyContent: "space-between", marginBottom: 25 },
  gridBox: { flex: 0.48, padding: 20, borderRadius: 24, borderWidth: 1 },
  iconCircle: { width: 40, height: 40, borderRadius: 20, justifyContent: "center", alignItems: "center", marginBottom: 12 },
  gridValue: { fontSize: 22, fontWeight: "bold" },
  gridLabel: { fontSize: 12, marginTop: 2 },
  infoBox: { flexDirection: "row", borderRadius: 16, padding: 15, alignItems: "center", borderWidth: 1 },
  infoText: { fontSize: 12, lineHeight: 18, flex: 1, marginLeft: 12 },
});
