import React, { useState, useEffect, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
  ActivityIndicator,
  Dimensions,
  Image,
  RefreshControl,
  Platform,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { 
  FadeInDown, 
  FadeInUp, 
  withRepeat, 
  withSequence, 
  withTiming, 
  useSharedValue, 
  useAnimatedStyle,
  withSpring
} from "react-native-reanimated";
import { supabase } from "../lib/supabase";
import { useTheme } from "../context/ThemeContext";

const { width } = Dimensions.get("window");

export default function Dashboard() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDarkMode, colors } = useTheme();
  
  const [balance, setBalance] = useState(0);
  const [adsLeft, setAdsLeft] = useState(3);
  const [isWatching, setIsWatching] = useState(false);
  const [streakDay, setStreakDay] = useState(1);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  // Animation values
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    initDashboard();
    // Start pulsing animation for the Watch button
    pulseScale.value = withRepeat(
      withSequence(
        withTiming(1.05, { duration: 1000 }),
        withTiming(1, { duration: 1000 })
      ),
      -1,
      true
    );
  }, []);

  const animatedPulseStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: pulseScale.value }]
    };
  });

  const initDashboard = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const { data: { user: authUser }, error: userError } = await supabase.auth.getUser();
      if (userError || !authUser) {
        router.replace("/login");
        return;
      }
      
      setUser(authUser);

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("balance, streak, last_checkin, full_name")
        .eq("id", authUser.id)
        .maybeSingle();

      if (profileError) {
        setDbError("Database tables missing! Please run the SQL script.");
        setBalance(authUser.user_metadata?.balance || 0);
      } else if (profile) {
        setBalance(profile.balance || 0);
        setStreakDay(profile.streak || 1);
        setDbError(null);
      } else {
        await repairProfile(authUser);
      }
    } catch (error) {
      console.error("Dashboard Init Error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const repairProfile = async (authUser: any) => {
    try {
      const { error } = await supabase.from("profiles").insert({
        id: authUser.id,
        full_name: authUser.user_metadata?.full_name || "New User",
        username: authUser.user_metadata?.username,
        v2e_id: authUser.user_metadata?.v2e_id,
        email: authUser.email,
        balance: authUser.user_metadata?.balance || 50
      });
      if (!error) initDashboard(true);
    } catch (e) {
      console.warn("Profile repair failed");
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    initDashboard(true);
  }, []);

  const handleWatchAd = async () => {
    if (adsLeft <= 0) {
      Alert.alert("Limit Reached", "Daily ads limit reached. Come back tomorrow!");
      return;
    }
    setIsWatching(true);
    // Simulate Video Ad Delay
    setTimeout(async () => {
      try {
        const reward = 25;
        const newBalance = balance + reward;
        
        const { error } = await supabase
          .from("profiles")
          .update({ balance: newBalance })
          .eq("id", user.id);

        if (error) throw error;

        await supabase.from("transactions").insert({
           user_id: user.id,
           type: "Video Reward",
           points: `+${reward}`,
           icon: "play-circle"
        });

        setBalance(newBalance);
        setAdsLeft(prev => prev - 1);
        setIsWatching(false);
        Alert.alert("💎 Reward Earned!", `+${reward} PTS added to your wallet.`);
      } catch (error: any) {
        setIsWatching(false);
        Alert.alert("Sync Error", "Run the SQL script in Supabase to enable point saving.");
      }
    }, 3000);
  };

  if (loading && !refreshing) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, justifyContent: "center" }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const avatarUrl = user?.user_metadata?.avatar_url;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} />
      
      {/* Background Glow Effect */}
      <View style={[styles.glowBackground, { backgroundColor: `${colors.primary}10` }]} />

      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        {dbError && (
          <View style={styles.errorBanner}>
            <Ionicons name="warning" size={14} color="#000" />
            <Text style={styles.errorText}>{dbError}</Text>
          </View>
        )}

        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity 
              style={[styles.avatar, { borderColor: colors.primary }]} 
              onPress={() => router.push("/profile")}
            >
              {avatarUrl ? (
                <Image source={{ uri: avatarUrl }} style={styles.avatarImg} />
              ) : (
                <Ionicons name="person" size={20} color={colors.primary} />
              )}
            </TouchableOpacity>
            <View>
              <Text style={[styles.greeting, { color: colors.textSecondary }]}>Welcome back,</Text>
              <Text style={[styles.logoText, { color: colors.text }]}>
                {user?.user_metadata?.full_name?.split(" ")[0] || "User"}
              </Text>
            </View>
          </View>
          <TouchableOpacity style={[styles.glassBtn, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="notifications-outline" size={22} color={colors.text} />
            <View style={[styles.notificationDot, { backgroundColor: colors.primary }]} />
          </TouchableOpacity>
        </View>

        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
          }
        >
          {/* Main Balance Card */}
          <TouchableOpacity activeOpacity={0.9} onPress={() => router.push("/wallet")}>
            <Animated.View entering={FadeInDown.delay(100)} style={[styles.glassCard, { borderColor: colors.border }]}>
              <LinearGradient 
                colors={isDarkMode ? ["rgba(30,41,59,0.8)", "rgba(15,23,42,0.9)"] : ["#FFFFFF", "#F8FAFC"]} 
                style={styles.cardGradient}
              >
                <View style={styles.balanceTop}>
                  <Text style={[styles.balanceLabel, { color: colors.textSecondary }]}>TOTAL BALANCE</Text>
                  <MaterialCommunityIcons name="integrated-circuit-chip" size={28} color={colors.primary} />
                </View>
                <View style={styles.balanceValueContainer}>
                  <Text style={[styles.balanceValue, { color: colors.text }]}>{balance.toLocaleString()}</Text>
                  <Text style={[styles.balanceUnit, { color: colors.primary }]}> PTS</Text>
                </View>
                
                <View style={styles.divider} />
                
                <View style={styles.balanceFooter}>
                  <View style={styles.footerItem}>
                    <Ionicons name="trending-up" size={16} color={colors.primary} />
                    <Text style={[styles.footerText, { color: colors.text }]}>+$4.25 today</Text>
                  </View>
                  <TouchableOpacity style={styles.withdrawBtn} onPress={() => router.push("/wallet")}>
                    <Text style={styles.withdrawText}>Withdraw</Text>
                    <Ionicons name="chevron-forward" size={14} color="#000" />
                  </TouchableOpacity>
                </View>
              </LinearGradient>
            </Animated.View>
          </TouchableOpacity>

          {/* Quick Actions Grid */}
          <View style={styles.quickActions}>
            {[
              { icon: "wallet-outline", label: "History", route: "/history" },
              { icon: "gift-outline", label: "Rewards", route: "/wallet" },
              { icon: "people-outline", label: "Refer", route: "/refer" },
              { icon: "stats-chart-outline", label: "Stats", route: "/stats" },
            ].map((action, i) => (
              <Animated.View key={i} entering={FadeInUp.delay(200 + (i * 50))} style={{ width: '23%' }}>
                <TouchableOpacity 
                  style={[styles.actionBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onPress={() => router.push(action.route as any)}
                >
                  <Ionicons name={action.icon as any} size={22} color={colors.primary} />
                </TouchableOpacity>
                <Text style={[styles.actionLabel, { color: colors.textSecondary }]}>{action.label}</Text>
              </Animated.View>
            ))}
          </View>

          {/* Weekly Streak Tracker */}
          <Animated.View entering={FadeInDown.delay(300)} style={styles.streakSection}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Weekly Streak</Text>
              <Text style={[styles.streakCount, { color: colors.primary }]}>{streakDay} Day Fire 🔥</Text>
            </View>
            <View style={styles.streakRow}>
              {[1, 2, 3, 4, 5, 6, 7].map(day => (
                <View 
                  key={day} 
                  style={[
                    styles.streakDay, 
                    { backgroundColor: colors.card, borderColor: colors.border }, 
                    day <= streakDay && { backgroundColor: colors.primary, borderColor: colors.primary }
                  ]}
                >
                  {day < streakDay ? (
                    <Ionicons name="checkmark" size={16} color="#000" />
                  ) : (
                    <Text style={[styles.streakText, { color: colors.textSecondary }, day === streakDay && { color: "#000", fontWeight: "bold" }]}>
                      {day}
                    </Text>
                  )}
                </View>
              ))}
            </View>
          </Animated.View>

          {/* Modern Video Task Card */}
          <Animated.View entering={FadeInDown.delay(400)} style={styles.taskCard}>
            <LinearGradient 
              colors={isDarkMode ? ["rgba(22,29,45,0.9)", "rgba(15,23,42,0.95)"] : ["#FFFFFF", "#F1F5F9"]} 
              style={[styles.taskGradient, { borderColor: colors.border }]}
            >
              <View style={styles.taskHeader}>
                <View style={styles.taskIconBg}>
                  <Ionicons name="videocam" size={24} color={colors.primary} />
                </View>
                <View style={styles.taskInfo}>
                  <Text style={[styles.taskTitle, { color: colors.text }]}>Daily Ad Boost</Text>
                  <Text style={[styles.taskDesc, { color: colors.textSecondary }]}>Earn 25 PTS instantly</Text>
                </View>
                <View style={[styles.badge, { backgroundColor: `${colors.primary}20` }]}>
                  <Text style={[styles.badgeText, { color: colors.primary }]}>{adsLeft} Left</Text>
                </View>
              </View>

              {/* Pulsing Watch Button */}
              <Animated.View style={animatedPulseStyle}>
                <TouchableOpacity 
                  style={styles.watchNowBtn} 
                  onPress={handleWatchAd} 
                  disabled={isWatching || adsLeft <= 0}
                  activeOpacity={0.8}
                >
                  <LinearGradient 
                    colors={adsLeft > 0 ? [colors.primary, colors.secondary] : ["#95a5a6", "#7f8c8d"]} 
                    style={styles.watchNowGradient}
                    start={{ x: 0, y: 0 }} 
                    end={{ x: 1, y: 1 }}
                  >
                    {isWatching ? (
                      <View style={styles.watchingState}>
                        <ActivityIndicator color="#000" size="small" />
                        <Text style={styles.watchNowText}>LOADING AD...</Text>
                      </View>
                    ) : (
                      <>
                        <Ionicons name="play" size={20} color="#000" style={{ marginRight: 8 }} />
                        <Text style={styles.watchNowText}>WATCH NOW</Text>
                      </>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>
            </LinearGradient>
          </Animated.View>

          <View style={{ height: 120 }} />
        </ScrollView>
      </SafeAreaView>

      {/* Floating Dock Navigation */}
      <View style={[styles.floatingDock, { backgroundColor: colors.tabBar, borderColor: colors.border }]}>
        <TouchableOpacity style={styles.dockItem} onPress={() => router.push("/dashboard")}>
          <Ionicons name="home" size={24} color={colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.dockItem} onPress={() => router.push("/wallet")}>
          <Ionicons name="wallet-outline" size={24} color={colors.textSecondary} />
        </TouchableOpacity>
        
        {/* Center Transfer Button */}
        <TouchableOpacity style={styles.centerDockBtn} onPress={() => router.push("/transfer")}>
          <LinearGradient colors={[colors.primary, colors.secondary]} style={styles.centerBtnGradient}>
            <Ionicons name="swap-horizontal" size={28} color="#000" />
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity style={styles.dockItem} onPress={() => router.push("/history")}>
          <Ionicons name="time-outline" size={24} color={colors.textSecondary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.dockItem} onPress={() => router.push("/profile")}>
          <Ionicons name="person-outline" size={24} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  glowBackground: { position: "absolute", top: -100, right: -100, width: 300, height: 300, borderRadius: 150, opacity: 0.5, filter: 'blur(50px)' as any },
  errorBanner: { backgroundColor: "#F1C40F", padding: 8, flexDirection: "row", justifyContent: "center", alignItems: "center" },
  errorText: { color: "#000", fontSize: 11, fontWeight: "bold", marginLeft: 8 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingTop: 10, paddingBottom: 15 },
  headerLeft: { flexDirection: "row", alignItems: "center" },
  avatar: { width: 45, height: 45, borderRadius: 22.5, justifyContent: "center", alignItems: "center", marginRight: 15, borderWidth: 2, overflow: "hidden", backgroundColor: "rgba(255,255,255,0.1)" },
  avatarImg: { width: "100%", height: "100%" },
  greeting: { fontSize: 12, fontWeight: "600", marginBottom: 2 },
  logoText: { fontSize: 18, fontWeight: "900", letterSpacing: 0.5 },
  glassBtn: { width: 45, height: 45, borderRadius: 16, justifyContent: "center", alignItems: "center", borderWidth: 1, backgroundColor: "rgba(255,255,255,0.05)" },
  notificationDot: { position: "absolute", top: 12, right: 12, width: 8, height: 8, borderRadius: 4 },
  scrollContent: { padding: 20 },
  glassCard: { borderRadius: 32, overflow: "hidden", marginBottom: 30, borderWidth: 1, shadowColor: "#000", shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 20, elevation: 10 },
  cardGradient: { padding: 25 },
  balanceTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 15 },
  balanceLabel: { fontSize: 11, fontWeight: "bold", letterSpacing: 2 },
  balanceValueContainer: { flexDirection: "row", alignItems: "baseline", marginBottom: 20 },
  balanceValue: { fontSize: 46, fontWeight: "900", letterSpacing: -1 },
  balanceUnit: { fontSize: 18, fontWeight: "bold", marginLeft: 8 },
  divider: { height: 1, backgroundColor: "rgba(255,255,255,0.1)", marginBottom: 15 },
  balanceFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  footerItem: { flexDirection: "row", alignItems: "center" },
  footerText: { fontSize: 13, fontWeight: "600", marginLeft: 8 },
  withdrawBtn: { backgroundColor: "#2ECC71", paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, flexDirection: "row", alignItems: "center" },
  withdrawText: { color: "#000", fontSize: 12, fontWeight: "bold", marginRight: 4 },
  quickActions: { flexDirection: "row", justifyContent: "space-between", marginBottom: 35 },
  actionBtn: { aspectRatio: 1, borderRadius: 20, justifyContent: "center", alignItems: "center", borderWidth: 1, shadowColor: "#000", shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 5 },
  actionLabel: { fontSize: 11, fontWeight: "600", textAlign: "center", marginTop: 8 },
  streakSection: { marginBottom: 35 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 15 },
  sectionTitle: { fontSize: 18, fontWeight: "bold" },
  streakCount: { fontSize: 13, fontWeight: "bold" },
  streakRow: { flexDirection: "row", justifyContent: "space-between" },
  streakDay: { width: (width - 60) / 7 - 5, aspectRatio: 1, borderRadius: 14, justifyContent: "center", alignItems: "center", borderWidth: 1 },
  streakText: { fontSize: 14, fontWeight: "600" },
  taskCard: { borderRadius: 28, overflow: "hidden", marginBottom: 20 },
  taskGradient: { padding: 20, borderWidth: 1, borderRadius: 28 },
  taskHeader: { flexDirection: "row", alignItems: "center", marginBottom: 25 },
  taskIconBg: { width: 50, height: 50, borderRadius: 18, backgroundColor: "rgba(46, 204, 113, 0.1)", justifyContent: "center", alignItems: "center", marginRight: 15 },
  taskInfo: { flex: 1 },
  taskTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 4 },
  taskDesc: { fontSize: 13 },
  badge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  badgeText: { fontSize: 10, fontWeight: "bold" },
  watchNowBtn: { borderRadius: 20, overflow: "hidden", shadowColor: "#2ECC71", shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 8 },
  watchNowGradient: { height: 65, flexDirection: "row", alignItems: "center", justifyContent: "center" },
  watchNowText: { color: "#000", fontSize: 16, fontWeight: "900", letterSpacing: 1 },
  watchingState: { flexDirection: "row", alignItems: "center" },
  floatingDock: { position: "absolute", bottom: Platform.OS === "ios" ? 30 : 20, alignSelf: "center", width: "90%", height: 75, borderRadius: 35, flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 10, borderWidth: 1, shadowColor: "#000", shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 15 },
  dockItem: { flex: 1, alignItems: "center", justifyContent: "center", height: "100%" },
  centerDockBtn: { width: 65, height: 65, borderRadius: 32.5, marginTop: -35, shadowColor: "#2ECC71", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 15, elevation: 10 },
  centerBtnGradient: { flex: 1, borderRadius: 32.5, justifyContent: "center", alignItems: "center" },
});
