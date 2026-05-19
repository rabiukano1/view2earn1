import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Dimensions,
  Switch,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown } from "react-native-reanimated";
import { supabase } from "../lib/supabase";
import { useTheme } from "../context/ThemeContext";

const { width, height } = Dimensions.get("window");

export default function Settings() {
  const router = useRouter();
  const { isDarkMode, toggleTheme, colors } = useTheme();
  
  const [notifsEnabled, setNotifsEnabled] = useState(true);
  const [autoPlay, setAutoPlay] = useState(false);
  const [biometrics, setBiometrics] = useState(false);
  const [vibration, setVibration] = useState(true);

  const handleLogout = async () => {
    Alert.alert("Log Out", "Are you sure you want to exit?", [
      { text: "Cancel", style: "cancel" },
      { text: "Log Out", style: "destructive", onPress: async () => {
        await supabase.auth.signOut();
        router.replace("/login");
      }}
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "This action is permanent and will delete all your points. Continue?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => Alert.alert("Confirm", "Check your email to confirm deletion.") }
      ]
    );
  };

  const SettingRow = ({ icon, label, desc, type = "switch", value, onValueChange, onPress }: any) => (
    <TouchableOpacity 
      style={[styles.settingRow, { borderBottomColor: colors.border }]} 
      activeOpacity={type === "link" ? 0.7 : 1}
      onPress={onPress}
    >
      <View style={[styles.settingIconBg, { backgroundColor: `${colors.primary}15` }]}>
        <Ionicons name={icon} size={20} color={colors.primary} />
      </View>
      <View style={styles.settingInfo}>
        <Text style={[styles.settingLabel, { color: colors.text }]}>{label}</Text>
        {desc && <Text style={[styles.settingDesc, { color: colors.textSecondary }]}>{desc}</Text>}
      </View>
      {type === "switch" && (
        <Switch 
          value={value} 
          onValueChange={onValueChange}
          trackColor={{ false: isDarkMode ? "#1F2937" : "#E2E8F0", true: "rgba(46, 204, 113, 0.4)" }}
          thumbColor={value ? colors.primary : "#94A3B8"}
        />
      )}
      {type === "link" && (
        <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} />
      
      <View style={styles.header}>
        <TouchableOpacity 
          style={[styles.backButton, { backgroundColor: colors.card, borderColor: colors.border }]} 
          onPress={() => router.back()}
        >
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Settings</Text>
        <TouchableOpacity 
          style={[styles.logoutBtn, { borderColor: "rgba(255, 71, 87, 0.2)" }]} 
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={22} color="#FF4757" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Profile Card Preview */}
        <Animated.View entering={FadeInDown.delay(100)} style={[styles.profileSummary, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <LinearGradient
            colors={[`${colors.primary}20`, "transparent"]}
            style={styles.summaryGradient}
          >
            <View style={styles.summaryContent}>
              <View style={styles.summaryInfo}>
                <Text style={[styles.summaryName, { color: colors.text }]}>Elite Membership</Text>
                <Text style={[styles.summaryStatus, { color: colors.textSecondary }]}>Active since April 2024</Text>
              </View>
              <View style={[styles.badge, { backgroundColor: `${colors.primary}10` }]}>
                <MaterialCommunityIcons name="shield-check" size={16} color={colors.primary} />
                <Text style={[styles.badgeText, { color: colors.primary }]}>Verified</Text>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* General Section */}
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>General Preferences</Text>
        <Animated.View entering={FadeInDown.delay(200)} style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <SettingRow 
            icon="moon-outline" 
            label="Dark Mode" 
            desc="Sleek nocturnal interface" 
            value={isDarkMode} 
            onValueChange={toggleTheme} 
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingRow 
            icon="notifications-outline" 
            label="Push Notifications" 
            desc="Alerts for earnings & bonuses" 
            value={notifsEnabled} 
            onValueChange={setNotifsEnabled} 
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingRow 
            icon="play-circle-outline" 
            label="Auto-play Videos" 
            desc="Start ads automatically" 
            value={autoPlay} 
            onValueChange={setAutoPlay} 
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingRow 
            icon="phone-portrait-outline" 
            label="Haptic Feedback" 
            desc="Tactile response on click" 
            value={vibration} 
            onValueChange={setVibration} 
          />
        </Animated.View>

        {/* Security Section */}
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Security & Privacy</Text>
        <Animated.View entering={FadeInDown.delay(300)} style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <SettingRow 
            icon="finger-print-outline" 
            label="Biometric Lock" 
            desc="Use FaceID or Fingerprint" 
            value={biometrics} 
            onValueChange={setBiometrics} 
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingRow 
            icon="shield-outline" 
            label="Privacy Settings" 
            type="link"
            onPress={() => Alert.alert("Privacy", "Your data is end-to-end encrypted.")}
          />
        </Animated.View>

        {/* Support Section */}
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Support & Help</Text>
        <Animated.View entering={FadeInDown.delay(400)} style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <SettingRow 
            icon="chatbubbles-outline" 
            label="Help Center (AI Chat)" 
            type="link"
            onPress={() => router.push("/chatbot")}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingRow 
            icon="information-circle-outline" 
            label="About VIEW2EARN" 
            type="link"
            onPress={() => Alert.alert("VIEW2EARN v1.0.4", "Built with ❤️ for earners worldwide.")}
          />
        </Animated.View>

        <Text style={[styles.versionText, { color: `${colors.text}30` }]}>VIEW2EARN Build 2024.42 • Secure Cloud Sync</Text>
        
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingTop: 10, paddingBottom: 20 },
  headerTitle: { fontSize: 22, fontWeight: "bold" },
  backButton: { width: 45, height: 45, borderRadius: 15, justifyContent: "center", alignItems: "center", borderWidth: 1 },
  logoutBtn: { width: 45, height: 45, borderRadius: 15, backgroundColor: "rgba(255, 71, 87, 0.1)", justifyContent: "center", alignItems: "center", borderWidth: 1 },
  scrollContent: { padding: 20 },
  profileSummary: { borderRadius: 24, marginBottom: 30, overflow: "hidden", borderWidth: 1 },
  summaryGradient: { padding: 20 },
  summaryContent: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  summaryInfo: { flex: 1 },
  summaryName: { fontSize: 18, fontWeight: "bold", marginBottom: 4 },
  summaryStatus: { fontSize: 12 },
  badge: { flexDirection: "row", alignItems: "center", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  badgeText: { fontSize: 10, fontWeight: "bold", marginLeft: 4, textTransform: "uppercase" },
  sectionTitle: { fontSize: 12, fontWeight: "bold", textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 15, marginLeft: 10 },
  sectionCard: { borderRadius: 24, padding: 8, borderWidth: 1, marginBottom: 30 },
  settingRow: { flexDirection: "row", alignItems: "center", padding: 16 },
  settingIconBg: { width: 40, height: 40, borderRadius: 12, justifyContent: "center", alignItems: "center", marginRight: 15 },
  settingInfo: { flex: 1 },
  settingLabel: { fontSize: 16, fontWeight: "600" },
  settingDesc: { fontSize: 11, marginTop: 2 },
  divider: { height: 1, marginHorizontal: 16 },
  versionText: { textAlign: "center", fontSize: 12, marginTop: 10, marginBottom: 40 },
});
