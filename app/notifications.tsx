import React from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useTheme } from "../context/ThemeContext";

const { width } = Dimensions.get("window");

const NOTIFICATIONS = [
  { id: 1, title: "Reward Credited!", body: "You earned 25 PTS for watching a video.", time: "2m ago", icon: "gift-outline", color: "#2ECC71" },
  { id: 2, title: "Streak Bonus!", body: "Day 5 complete! Keep going to win the weekly prize.", time: "1h ago", icon: "flash-outline", color: "#F1C40F" },
  { id: 3, title: "Referral Success", body: "John Doe joined using your link. +50 PTS added.", time: "5h ago", icon: "people-outline", color: "#3498DB" },
  { id: 4, title: "New Task Available", body: "A new high-reward task is now available for you.", time: "1d ago", icon: "sparkles-outline", color: "#E67E22" },
];

export default function Notifications() {
  const router = useRouter();
  const { isDarkMode, colors } = useTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} />
      
      <View style={styles.header}>
        <TouchableOpacity style={[styles.backButton, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Notifications</Text>
        <TouchableOpacity style={styles.clearBtn}>
          <Text style={{ color: colors.primary, fontWeight: "600" }}>Clear All</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {NOTIFICATIONS.length > 0 ? (
          NOTIFICATIONS.map((notif, index) => (
            <Animated.View key={notif.id} entering={FadeInDown.delay(index * 100)} style={[styles.notifCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.iconBg, { backgroundColor: `${notif.color}15` }]}>
                <Ionicons name={notif.icon as any} size={22} color={notif.color} />
              </View>
              <View style={styles.content}>
                <View style={styles.notifHeader}>
                  <Text style={[styles.title, { color: colors.text }]}>{notif.title}</Text>
                  <Text style={[styles.time, { color: colors.textSecondary }]}>{notif.time}</Text>
                </View>
                <Text style={[styles.body, { color: colors.textSecondary }]}>{notif.body}</Text>
              </View>
            </Animated.View>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="notifications-off-outline" size={80} color={colors.border} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No notifications yet</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingTop: 10, paddingBottom: 20 },
  headerTitle: { fontSize: 20, fontWeight: "bold" },
  backButton: { width: 42, height: 42, borderRadius: 12, justifyContent: "center", alignItems: "center", borderWidth: 1 },
  clearBtn: { padding: 8 },
  scrollContent: { padding: 20 },
  notifCard: { flexDirection: "row", padding: 16, borderRadius: 22, marginBottom: 15, borderWidth: 1, alignItems: "center" },
  iconBg: { width: 50, height: 50, borderRadius: 16, justifyContent: "center", alignItems: "center", marginRight: 15 },
  content: { flex: 1 },
  notifHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  title: { fontSize: 16, fontWeight: "bold" },
  time: { fontSize: 11 },
  body: { fontSize: 13, lineHeight: 18 },
  emptyContainer: { flex: 1, alignItems: "center", justifyContent: "center", marginTop: 100 },
  emptyText: { fontSize: 16, marginTop: 20, fontWeight: "500" },
});
