import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Dimensions,
  Share,
  Alert,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import * as Clipboard from "expo-clipboard";
import { supabase } from "../lib/supabase";
import { useTheme } from "../context/ThemeContext";

const { width } = Dimensions.get("window");

export default function Refer() {
  const router = useRouter();
  const { isDarkMode, colors } = useTheme();
  
  const [referralCode, setReferralCode] = useState("");
  const [totalReferrals, setTotalReferrals] = useState(0);

  useEffect(() => {
    fetchReferralData();
  }, []);

  const fetchReferralData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const code = user.id.slice(0, 8).toUpperCase();
        setReferralCode(code);
        setTotalReferrals(user.user_metadata?.referrals || 0);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const copyToClipboard = async () => {
    await Clipboard.setStringAsync(referralCode);
    Alert.alert("Copied!", "Referral code copied to clipboard.");
  };

  const onShare = async () => {
    try {
      await Share.share({
        message: `Join VIEW2EARN and start earning rewards! Use my code ${referralCode} to get a 50 PTS bonus: https://view2earn.app/download`,
      });
    } catch (error: any) {
      Alert.alert(error.message);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} />
      
      <View style={styles.header}>
        <TouchableOpacity style={[styles.backButton, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Refer & Earn</Text>
        <View style={{ width: 42 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.delay(200)} style={[styles.heroCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <LinearGradient colors={isDarkMode ? ["rgba(46, 204, 113, 0.2)", "transparent"] : ["rgba(46, 204, 113, 0.1)", "transparent"]} style={styles.heroGradient}>
            <View style={[styles.iconBg, { backgroundColor: `${colors.primary}20` }]}>
              <Ionicons name="people" size={40} color={colors.primary} />
            </View>
            <Text style={[styles.heroTitle, { color: colors.text }]}>Invite Friends</Text>
            <Text style={[styles.heroDesc, { color: colors.textSecondary }]}>
              Share your code and get <Text style={{ color: colors.primary, fontWeight: "bold" }}>50 PTS</Text> for every friend who joins.
            </Text>
          </LinearGradient>
        </Animated.View>

        <View style={styles.codeContainer}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>YOUR REFERRAL CODE</Text>
          <View style={[styles.codeBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.codeText, { color: colors.text }]}>{referralCode || "LOADING..."}</Text>
            <TouchableOpacity style={[styles.copyBtn, { backgroundColor: colors.primary }]} onPress={copyToClipboard}>
              <Ionicons name="copy-outline" size={20} color="#000" />
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity style={styles.shareBtn} onPress={onShare}>
          <LinearGradient colors={[colors.primary, colors.secondary]} style={styles.shareGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
            <Text style={styles.shareText}>SHARE INVITE LINK</Text>
            <Ionicons name="share-social" size={20} color="#000" />
          </LinearGradient>
        </TouchableOpacity>

        <View style={styles.statsRow}>
          <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statValue, { color: colors.primary }]}>{totalReferrals}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Friends Joined</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statValue, { color: colors.primary }]}>{totalReferrals * 50}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Bonus Earned</Text>
          </View>
        </View>

        <View style={[styles.infoBox, { backgroundColor: `${colors.primary}05`, borderColor: `${colors.primary}15` }]}>
          <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
          <Text style={[styles.infoText, { color: `${colors.text}60` }]}>
            Bonuses are credited instantly after your friend verifies their account.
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
  heroCard: { borderRadius: 30, overflow: "hidden", marginBottom: 30, borderWidth: 1 },
  heroGradient: { padding: 30, alignItems: "center" },
  iconBg: { width: 80, height: 80, borderRadius: 30, justifyContent: "center", alignItems: "center", marginBottom: 20 },
  heroTitle: { fontSize: 26, fontWeight: "bold", marginBottom: 10 },
  heroDesc: { fontSize: 15, textAlign: "center", lineHeight: 22 },
  codeContainer: { marginBottom: 25 },
  label: { fontSize: 12, fontWeight: "bold", letterSpacing: 1.5, marginBottom: 12, marginLeft: 5 },
  codeBox: { height: 70, borderRadius: 20, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, borderWidth: 1 },
  codeText: { fontSize: 24, fontWeight: "900", letterSpacing: 4 },
  copyBtn: { width: 45, height: 45, borderRadius: 12, justifyContent: "center", alignItems: "center" },
  shareBtn: { borderRadius: 20, overflow: "hidden", marginBottom: 30 },
  shareGradient: { height: 65, flexDirection: "row", alignItems: "center", justifyContent: "center" },
  shareText: { color: "#000", fontSize: 16, fontWeight: "bold", marginRight: 10 },
  statsRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 25 },
  statBox: { flex: 0.48, padding: 20, borderRadius: 22, alignItems: "center", borderWidth: 1 },
  statValue: { fontSize: 22, fontWeight: "bold" },
  statLabel: { fontSize: 12, marginTop: 5 },
  infoBox: { flexDirection: "row", borderRadius: 16, padding: 15, alignItems: "center", borderWidth: 1 },
  infoText: { fontSize: 12, lineHeight: 18, flex: 1, marginLeft: 12 },
});
