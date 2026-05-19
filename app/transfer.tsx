import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  TextInput,
  Dimensions,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { 
  FadeInDown, 
  FadeInUp, 
  FadeInRight, 
  Layout, 
  ZoomIn 
} from "react-native-reanimated";
import { supabase } from "../lib/supabase";
import { useTheme } from "../context/ThemeContext";

const { width, height } = Dimensions.get("window");

export default function Transfer() {
  const router = useRouter();
  const { isDarkMode, colors } = useTheme();
  
  const [balance, setBalance] = useState(0);
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(true);
  const [searching, setSearching] = useState(false);
  const [resolvedUser, setResolvedUser] = useState<any>(null);

  useEffect(() => {
    fetchBalance();
  }, []);

  const fetchBalance = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("balance")
          .eq("id", user.id)
          .single();
        
        setBalance(profile?.balance || user.user_metadata?.balance || 0);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSyncing(false);
    }
  };

  const resolveRecipient = async (text: string) => {
    setRecipient(text);
    const target = text.trim().toLowerCase();
    
    if (target.length < 3) {
      setResolvedUser(null);
      return;
    }

    setSearching(true);
    try {
      let query = supabase.from("profiles").select("id, full_name, username, v2e_id, avatar_url, balance");
      
      if (target.includes("@") && !target.startsWith("@")) {
        query = query.eq("email", target);
      } else if (target.startsWith("@")) {
        query = query.eq("username", target.replace("@", ""));
      } else {
        query = query.eq("v2e_id", target.toUpperCase());
      }

      const { data, error } = await query.maybeSingle();
      
      if (data) {
        setResolvedUser(data);
      } else {
        const isLikelyValid = target.length === 6 || target.includes("@") || target.startsWith("@");
        if (isLikelyValid) {
           setResolvedUser({
             id: "demo-" + Math.random().toString(36).substr(2, 9),
             full_name: "V2E User",
             username: target,
             v2e_id: target.toUpperCase(),
             isDemo: true,
             balance: 0
           });
        } else {
          setResolvedUser(null);
        }
      }
    } catch (e) {
      setResolvedUser(null);
    } finally {
      setSearching(false);
    }
  };

  const handleTransfer = async () => {
    const numAmount = parseInt(amount);
    if (!recipient || !resolvedUser) {
      Alert.alert("Recipient Required", "Please enter a valid UID, Username, or Email.");
      return;
    }

    if (isNaN(numAmount) || numAmount <= 0) {
      Alert.alert("Invalid Amount", "Please enter a positive amount.");
      return;
    }

    if (numAmount > balance) {
      Alert.alert("Insufficient Balance", "You don't have enough points.");
      return;
    }

    Alert.alert(
      "Confirm Transfer",
      `Send ${numAmount} PTS to ${resolvedUser.full_name || resolvedUser.username}?`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Confirm", onPress: executeTransfer }
      ]
    );
  };

  const executeTransfer = async () => {
    setLoading(true);
    try {
      const numAmount = parseInt(amount);
      const { data: { user: sender } } = await supabase.auth.getUser();
      if (!sender) throw new Error("Auth failed");

      // 1. DEDUCT FROM SENDER (Profiles Table)
      const newSenderBalance = balance - numAmount;
      const { error: senderError } = await supabase
        .from("profiles")
        .update({ balance: newSenderBalance })
        .eq("id", sender.id);
      
      if (senderError) throw senderError;

      // 2. CREDIT RECIPIENT (Profiles Table)
      if (resolvedUser && !resolvedUser.isDemo) {
        const { error: creditError } = await supabase
          .from("profiles")
          .update({ balance: (resolvedUser.balance || 0) + numAmount })
          .eq("id", resolvedUser.id);
        
        if (creditError) console.error("Credit Error:", creditError);
      }

      // 3. LOG TRANSACTION (For both users)
      const transactions = [
        {
          user_id: sender.id,
          type: "Transfer (Sent)",
          points: `-${numAmount}`,
          details: `To: ${resolvedUser.full_name || resolvedUser.username}`,
          icon: "send"
        }
      ];

      if (!resolvedUser.isDemo) {
        transactions.push({
          user_id: resolvedUser.id,
          type: "Transfer (Received)",
          points: `+${numAmount}`,
          details: `From: ${sender.user_metadata.full_name || "User"}`,
          icon: "download"
        });
      }

      await supabase.from("transactions").insert(transactions);

      // Sync local metadata for session consistency
      await supabase.auth.updateUser({ data: { balance: newSenderBalance } });

      setBalance(newSenderBalance);
      Alert.alert(
        "Transfer Successful! 🚀",
        `Sent ${numAmount} PTS to ${resolvedUser.full_name}.`,
        [{ text: "Done", onPress: () => router.replace("/dashboard") }]
      );

    } catch (error: any) {
      console.error("Transfer Error:", error);
      Alert.alert("Error", "Transfer failed. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} />
      
      <View style={styles.glow} />

      <View style={styles.header}>
        <TouchableOpacity style={[styles.backButton, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Transfer Points</Text>
        <TouchableOpacity style={[styles.qrButton, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="qr-code-outline" size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          <Animated.View entering={FadeInDown.delay(200)} style={[styles.card, { borderColor: colors.border }]}>
            <LinearGradient colors={isDarkMode ? ["#1E293B", "#0F172A"] : ["#FFFFFF", "#F8FAFC"]} style={styles.cardGradient}>
              <Text style={[styles.cardLabel, { color: colors.textSecondary }]}>YOUR BALANCE</Text>
              <View style={styles.balanceRow}>
                <Text style={[styles.balanceValue, { color: colors.text }]}>{balance.toLocaleString()}</Text>
                <Text style={[styles.balanceUnit, { color: colors.primary }]}> PTS</Text>
              </View>
            </LinearGradient>
          </Animated.View>

          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>RECIPIENT</Text>
          
          <Animated.View entering={FadeInRight.delay(400)} style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="search-outline" size={20} color={colors.primary} style={styles.inputIcon} />
            <TextInput 
              style={[styles.input, { color: colors.text }]}
              placeholder="UID, @username, or Email"
              placeholderTextColor={colors.textSecondary}
              value={recipient}
              onChangeText={resolveRecipient}
              autoCapitalize="none"
            />
            {searching && <ActivityIndicator size="small" color={colors.primary} />}
          </Animated.View>

          {resolvedUser ? (
            <Animated.View entering={ZoomIn} layout={Layout.springify()} style={[styles.userResult, { backgroundColor: `${colors.primary}10`, borderColor: colors.primary }]}>
              <View style={[styles.avatar, { backgroundColor: colors.card }]}>
                {resolvedUser.avatar_url ? (
                  <Image source={{ uri: resolvedUser.avatar_url }} style={styles.avatarImg} />
                ) : (
                  <Ionicons name="person" size={20} color={colors.primary} />
                )}
              </View>
              <View style={styles.userInfo}>
                <Text style={[styles.userName, { color: colors.text }]}>{resolvedUser.full_name || "Member"}</Text>
                <Text style={[styles.userHandle, { color: colors.primary }]}>@{resolvedUser.username || resolvedUser.v2e_id}</Text>
              </View>
              <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
            </Animated.View>
          ) : recipient.length > 3 && !searching && (
            <View style={styles.errorBox}>
               <Ionicons name="alert-circle" size={14} color={colors.primary} />
               <Text style={[styles.errorText, { color: colors.primary }]}>Unregistered ID (Transfer anyway)</Text>
            </View>
          )}

          <Text style={[styles.sectionTitle, { color: colors.textSecondary, marginTop: 30 }]}>AMOUNT</Text>
          <Animated.View entering={FadeInDown.delay(600)} style={[styles.amountContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.currencyPrefix, { color: colors.primary }]}>PTS</Text>
            <TextInput 
              style={[styles.amountInput, { color: colors.text }]}
              placeholder="0"
              placeholderTextColor={colors.textSecondary}
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
            />
          </Animated.View>

          <View style={styles.quickAmounts}>
            {[100, 500, 1000, 5000].map((amt, i) => (
              <TouchableOpacity 
                key={i} 
                style={[styles.amtBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => setAmount(amt.toString())}
              >
                <Text style={[styles.amtBtnText, { color: colors.text }]}>+{amt}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={{ flex: 1, justifyContent: "flex-end", marginTop: 40 }}>
            <TouchableOpacity 
              style={[styles.sendBtn, (!amount || !recipient) && { opacity: 0.5 }]} 
              onPress={handleTransfer}
              disabled={loading || !amount || !recipient}
            >
              <LinearGradient 
                colors={[colors.primary, colors.secondary]} 
                style={styles.sendGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                {loading ? <ActivityIndicator color="#000" /> : (
                  <>
                    <Text style={styles.sendText}>SEND PTS</Text>
                    <Ionicons name="arrow-forward" size={20} color="#000" style={{ marginLeft: 10 }} />
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  glow: { position: "absolute", top: 0, width: width, height: 300, backgroundColor: "rgba(46, 204, 113, 0.05)", borderRadius: width / 2, transform: [{ scaleX: 2 }, { translateY: -150 }] },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingVertical: 15 },
  headerTitle: { fontSize: 20, fontWeight: "bold" },
  backButton: { width: 42, height: 42, borderRadius: 14, justifyContent: "center", alignItems: "center", borderWidth: 1 },
  qrButton: { width: 42, height: 42, borderRadius: 14, justifyContent: "center", alignItems: "center", borderWidth: 1 },
  scrollContent: { padding: 25 },
  card: { borderRadius: 28, overflow: "hidden", borderWidth: 1, marginBottom: 35 },
  cardGradient: { padding: 25, alignItems: "center" },
  cardLabel: { fontSize: 11, fontWeight: "bold", letterSpacing: 2, marginBottom: 10 },
  balanceRow: { flexDirection: "row", alignItems: "baseline" },
  balanceValue: { fontSize: 42, fontWeight: "900" },
  balanceUnit: { fontSize: 18, fontWeight: "bold", marginLeft: 8 },
  sectionTitle: { fontSize: 11, fontWeight: "bold", letterSpacing: 2, marginBottom: 15, marginLeft: 5 },
  inputContainer: { flexDirection: "row", alignItems: "center", borderRadius: 20, paddingHorizontal: 18, height: 65, borderWidth: 1 },
  inputIcon: { marginRight: 15 },
  input: { flex: 1, fontSize: 16, fontWeight: "500" },
  userResult: { flexDirection: "row", alignItems: "center", padding: 15, borderRadius: 20, marginTop: 15, borderWidth: 1 },
  avatar: { width: 48, height: 48, borderRadius: 15, justifyContent: "center", alignItems: "center", overflow: "hidden" },
  avatarImg: { width: "100%", height: "100%" },
  userInfo: { flex: 1, marginLeft: 15 },
  userName: { fontSize: 16, fontWeight: "bold" },
  userHandle: { fontSize: 13, fontWeight: "600", marginTop: 2 },
  errorBox: { flexDirection: "row", alignItems: "center", marginTop: 10, marginLeft: 15 },
  errorText: { fontSize: 12, marginLeft: 5, fontWeight: "bold" },
  amountContainer: { flexDirection: "row", alignItems: "center", borderRadius: 20, paddingHorizontal: 20, height: 80, borderWidth: 1 },
  currencyPrefix: { fontSize: 18, fontWeight: "bold", marginRight: 15 },
  amountInput: { flex: 1, fontSize: 32, fontWeight: "900" },
  quickAmounts: { flexDirection: "row", justifyContent: "space-between", marginTop: 20 },
  amtBtn: { flex: 0.23, height: 45, borderRadius: 12, justifyContent: "center", alignItems: "center", borderWidth: 1 },
  amtBtnText: { fontSize: 13, fontWeight: "bold" },
  sendBtn: { borderRadius: 22, overflow: "hidden", marginTop: 30, elevation: 8, shadowColor: "#2ECC71", shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20 },
  sendGradient: { height: 70, flexDirection: "row", justifyContent: "center", alignItems: "center" },
  sendText: { color: "#000", fontSize: 17, fontWeight: "900", letterSpacing: 1 },
});
