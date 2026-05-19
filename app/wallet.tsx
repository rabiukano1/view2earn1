import React, { useState, useEffect, useCallback } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Dimensions,
  TextInput,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown, FadeInUp, SlideInRight } from "react-native-reanimated";
import { supabase } from "../lib/supabase";
import { useTheme } from "../context/ThemeContext";

const { width, height } = Dimensions.get("window");

const REDEEM_OPTIONS = [
  { id: 1, name: "Mobile Airtime", icon: "phone-portrait-outline", color: "#3498DB", min: 0 },
  { id: 2, name: "PayPal Transfer", icon: "logo-paypal", color: "#003087", min: 0 },
  { id: 3, name: "SDA Token (Crypto)", icon: "flash-outline", color: "#F1C40F", min: 0 },
  { id: 4, name: "Amazon Gift Card", icon: "gift-outline", color: "#E67E22", min: 0 },
];

export default function Wallet() {
  const router = useRouter();
  const { isDarkMode, colors } = useTheme();
  
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  useEffect(() => {
    fetchBalance();
  }, []);

  const fetchBalance = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        // FETCH FROM PROFILES TABLE (LIVE)
        const { data: profile } = await supabase
          .from("profiles")
          .select("balance")
          .eq("id", user.id)
          .single();

        if (profile) {
          setBalance(profile.balance || 0);
        } else {
          setBalance(user.user_metadata?.balance || 0);
        }
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchBalance(true);
  }, []);

  const handleRedeem = (option: any) => {
    Alert.alert("Confirm Redemption", `Would you like to redeem points for ${option.name}?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Proceed", onPress: () => Alert.alert("Success", "Request sent! Processing takes 24-48 hours.") }
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} />
      
      <View style={styles.header}>
        <TouchableOpacity style={[styles.backButton, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>My Wallet</Text>
        <TouchableOpacity style={[styles.historyButton, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={() => router.push("/history")}>
          <Ionicons name="time-outline" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary]} />
        }
      >
        <Animated.View entering={FadeInDown.delay(200)} style={[styles.balanceCard, { borderColor: colors.border }]}>
          <LinearGradient
            colors={isDarkMode ? ["#161D2D", "#0F172A"] : ["#FFFFFF", "#F1F5F9"]}
            style={styles.balanceGradient}
          >
            <View style={styles.balanceHeader}>
              <Text style={[styles.balanceLabel, { color: isDarkMode ? "rgba(255,255,255,0.6)" : "rgba(0,0,0,0.5)" }]}>AVAILABLE BALANCE</Text>
              <MaterialCommunityIcons name="integrated-circuit-chip" size={32} color={colors.primary} />
            </View>
            <View style={styles.balanceValueContainer}>
              <Text style={[styles.balanceValue, { color: colors.text }]}>{balance.toLocaleString()}</Text>
              <Text style={[styles.balanceUnit, { color: colors.primary }]}> PTS</Text>
            </View>
            <View style={styles.balanceFooter}>
              <View style={styles.equivalent}>
                <Text style={[styles.equivalentText, { color: `${colors.text}50` }]}>≈ ${(balance / 1000).toFixed(2)} USD</Text>
              </View>
              <TouchableOpacity style={[styles.topupBtn, { backgroundColor: colors.primary }]} onPress={() => router.push("/transfer")}>
                <Text style={styles.topupText}>Transfer</Text>
                <Ionicons name="arrow-up-outline" size={14} color="#000" />
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </Animated.View>

        <View style={styles.statsRow}>
          <Animated.View entering={FadeInUp.delay(400)} style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Monthly Earnings</Text>
            <Text style={[styles.statValue, { color: colors.primary }]}>+4,250</Text>
          </Animated.View>
          <Animated.View entering={FadeInUp.delay(500)} style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Pending</Text>
            <Text style={[styles.statValue, { color: "#F1C40F" }]}>150</Text>
          </Animated.View>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Redeem Rewards</Text>
        <View style={styles.redeemGrid}>
          {REDEEM_OPTIONS.map((option, index) => (
            <Animated.View key={option.id} entering={SlideInRight.delay(600 + index * 100)} style={styles.redeemWrapper}>
              <TouchableOpacity 
                style={[styles.redeemCard, { backgroundColor: colors.card, borderColor: colors.border }, selectedOption === option.id && { borderColor: colors.primary, backgroundColor: `${colors.primary}05` }]}
                onPress={() => handleRedeem(option)}
              >
                <View style={[styles.iconBg, { backgroundColor: `${option.color}20` }]}>
                  <Ionicons name={option.icon as any} size={24} color={option.color} />
                </View>
                <Text style={[styles.redeemName, { color: colors.text }]}>{option.name}</Text>
                <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} style={styles.cardArrow} />
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>

        <View style={[styles.infoBox, { backgroundColor: `${colors.primary}05`, borderColor: `${colors.primary}15` }]}>
          <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
          <Text style={[styles.infoText, { color: `${colors.text}60` }]}>
            Redemptions are processed within 24-48 hours. Make sure your account details are correct.
          </Text>
        </View>
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingTop: 10, paddingBottom: 20 },
  headerTitle: { fontSize: 20, fontWeight: "bold" },
  backButton: { width: 42, height: 42, borderRadius: 12, justifyContent: "center", alignItems: "center", borderWidth: 1 },
  historyButton: { width: 42, height: 42, borderRadius: 12, justifyContent: "center", alignItems: "center", borderWidth: 1 },
  scrollContent: { padding: 20 },
  balanceCard: { borderRadius: 30, overflow: "hidden", marginBottom: 25, borderWidth: 1, elevation: 10 },
  balanceGradient: { padding: 25 },
  balanceHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 15 },
  balanceLabel: { fontSize: 12, fontWeight: "bold", letterSpacing: 1.5 },
  balanceValueContainer: { flexDirection: "row", alignItems: "baseline", marginBottom: 20 },
  balanceValue: { fontSize: 42, fontWeight: "900" },
  balanceUnit: { fontSize: 18, marginLeft: 5, fontWeight: "bold" },
  balanceFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  equivalentText: { fontSize: 14, fontWeight: "600" },
  topupBtn: { flexDirection: "row", alignItems: "center", paddingHorizontal: 15, paddingVertical: 8, borderRadius: 12 },
  topupText: { color: "#000", fontSize: 13, fontWeight: "bold", marginRight: 5 },
  statsRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 35 },
  statBox: { flex: 0.48, borderRadius: 20, padding: 18, borderWidth: 1 },
  statLabel: { fontSize: 11, fontWeight: "600", marginBottom: 8 },
  statValue: { fontSize: 18, fontWeight: "bold" },
  sectionTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 20 },
  redeemGrid: { marginBottom: 25 },
  redeemWrapper: { marginBottom: 12 },
  redeemCard: { flexDirection: "row", alignItems: "center", borderRadius: 22, padding: 15, borderWidth: 1, position: "relative" },
  iconBg: { width: 50, height: 50, borderRadius: 16, justifyContent: "center", alignItems: "center", marginRight: 15 },
  redeemName: { fontSize: 16, fontWeight: "bold", flex: 1 },
  cardArrow: { position: "absolute", right: 15 },
  infoBox: { flexDirection: "row", borderRadius: 16, padding: 15, alignItems: "center", borderWidth: 1 },
  infoText: { fontSize: 12, lineHeight: 18, flex: 1, marginLeft: 12 },
});
