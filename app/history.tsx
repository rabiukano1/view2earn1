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
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown } from "react-native-reanimated";
import { supabase } from "../lib/supabase";
import { useTheme } from "../context/ThemeContext";

const { width } = Dimensions.get("window");

export default function History() {
  const router = useRouter();
  const { isDarkMode, colors } = useTheme();
  
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        // Fallback static data if table doesn't exist
        console.warn("Transactions table not found, using demo data");
        setTransactions([
          { id: 1, type: "Video Reward", points: "+25", created_at: new Date().toISOString(), icon: "play-circle" },
          { id: 2, type: "Daily Streak", points: "+10", created_at: new Date().toISOString(), icon: "flash" },
        ]);
      } else {
        setTransactions(data || []);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchHistory();
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString() + ", " + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} />
      
      <View style={styles.header}>
        <TouchableOpacity style={[styles.backButton, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Earnings History</Text>
        <View style={{ width: 42 }} />
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        {loading && !refreshing ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 20 }} />
        ) : transactions.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="receipt-outline" size={60} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No transactions yet</Text>
          </View>
        ) : (
          transactions.map((tx, index) => (
            <Animated.View key={tx.id} entering={FadeInDown.delay(index * 50)} style={[styles.txCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.iconBg, { backgroundColor: `${colors.primary}15` }]}>
                <Ionicons name={(tx.icon || "list") as any} size={22} color={colors.primary} />
              </View>
              <View style={styles.txInfo}>
                <Text style={[styles.txType, { color: colors.text }]}>{tx.type}</Text>
                <Text style={[styles.txDate, { color: colors.textSecondary }]}>{formatDate(tx.created_at)}</Text>
                {tx.details && <Text style={[styles.txDetails, { color: colors.textSecondary }]}>{tx.details}</Text>}
              </View>
              <Text style={[styles.txPoints, { color: tx.points.startsWith("-") ? "#FF4757" : colors.primary }]}>
                {tx.points} PTS
              </Text>
            </Animated.View>
          ))
        )}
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
  scrollContent: { padding: 20 },
  emptyState: { alignItems: "center", marginTop: 100 },
  emptyText: { fontSize: 16, marginTop: 15, fontWeight: "500" },
  txCard: { flexDirection: "row", alignItems: "center", padding: 16, borderRadius: 22, marginBottom: 12, borderWidth: 1 },
  iconBg: { width: 50, height: 50, borderRadius: 16, justifyContent: "center", alignItems: "center", marginRight: 15 },
  txInfo: { flex: 1 },
  txType: { fontSize: 16, fontWeight: "bold" },
  txDate: { fontSize: 11, marginTop: 2, opacity: 0.7 },
  txDetails: { fontSize: 12, marginTop: 4, fontStyle: "italic" },
  txPoints: { fontSize: 16, fontWeight: "bold" },
});
