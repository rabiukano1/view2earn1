import React, { useState, useRef, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown, SlideInRight } from "react-native-reanimated";
import { useTheme } from "../context/ThemeContext";

const { width } = Dimensions.get("window");

interface Message {
  id: number;
  text: string;
  sender: "user" | "bot";
  time: string;
}

export default function Chatbot() {
  const router = useRouter();
  const { isDarkMode, colors } = useTheme();
  const scrollViewRef = useRef<ScrollView>(null);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Hello! I'm VIEW2EARN AI. How can I help you today?",
      sender: "bot",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);

  const botResponses: Record<string, string> = {
    "earnings": "You earn points by watching videos. Each premium ad gives you 25 PTS. You can also earn through referrals!",
    "withdraw": "You can withdraw your earnings from the Wallet section. Minimum withdrawal is 1,000 PTS for Airtime.",
    "account": "You can manage your profile, avatar, and settings from the Profile tab.",
    "hello": "Hi there! I'm here to help you earn more with VIEW2EARN. Ask me about earnings or withdrawals!",
  };

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg: Message = {
      id: Date.now(),
      text: input.trim(),
      sender: "user",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);
    setTimeout(() => {
      const lowerInput = input.toLowerCase();
      let responseText = "I'm not sure about that. Try asking about 'earnings', 'withdraw', or 'account'!";
      for (const key in botResponses) {
        if (lowerInput.includes(key)) {
          responseText = botResponses[key];
          break;
        }
      }
      const botMsg: Message = { id: Date.now() + 1, text: responseText, sender: "bot", time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 1500);
  };

  useEffect(() => {
    setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
  }, [messages, isTyping]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} />
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity style={[styles.backButton, { backgroundColor: colors.card }]} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <View style={[styles.botAvatar, { backgroundColor: colors.primary }]}>
            <Ionicons name="sparkles" size={16} color="#000" />
            <View style={[styles.onlineDot, { borderColor: colors.background }]} />
          </View>
          <View>
            <Text style={[styles.headerTitle, { color: colors.text }]}>VIEW2EARN Support AI</Text>
            <Text style={[styles.headerStatus, { color: colors.primary }]}>Always Active</Text>
          </View>
        </View>
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <ScrollView ref={scrollViewRef} contentContainerStyle={styles.chatContainer} showsVerticalScrollIndicator={false}>
          {messages.map((msg) => (
            <Animated.View key={msg.id} entering={msg.sender === "user" ? SlideInRight : FadeInDown} style={[styles.messageWrapper, msg.sender === "user" ? styles.userWrapper : styles.botWrapper]}>
              <LinearGradient colors={msg.sender === "user" ? [colors.primary, colors.secondary] : [colors.card, colors.card]} style={styles.messageBubble}>
                <Text style={[styles.messageText, { color: msg.sender === "user" ? "#000" : colors.text }]}>{msg.text}</Text>
              </LinearGradient>
              <Text style={[styles.messageTime, { color: colors.textSecondary }]}>{msg.time}</Text>
            </Animated.View>
          ))}
          {isTyping && (
            <View style={styles.botWrapper}>
              <View style={[styles.messageBubble, styles.typingBubble, { backgroundColor: colors.card }]}>
                <View style={styles.typingDots}><View style={[styles.dot, { backgroundColor: colors.textSecondary }]} /><View style={[styles.dot, { backgroundColor: colors.textSecondary }]} /><View style={[styles.dot, { backgroundColor: colors.textSecondary }]} /></View>
              </View>
            </View>
          )}
        </ScrollView>
        <View style={styles.inputBar}>
          <TextInput style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]} placeholder="Ask anything..." placeholderTextColor={colors.textSecondary} value={input} onChangeText={setInput} multiline />
          <TouchableOpacity style={styles.sendBtn} onPress={handleSend}>
            <LinearGradient colors={[colors.primary, colors.secondary]} style={styles.sendGradient}><Ionicons name="paper-plane" size={20} color="#000" /></LinearGradient>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1 },
  backButton: { width: 40, height: 40, borderRadius: 12, justifyContent: "center", alignItems: "center", marginRight: 15 },
  headerTitleContainer: { flexDirection: "row", alignItems: "center" },
  botAvatar: { width: 40, height: 40, borderRadius: 20, justifyContent: "center", alignItems: "center", marginRight: 12 },
  onlineDot: { position: "absolute", bottom: 0, right: 0, width: 10, height: 10, borderRadius: 5, backgroundColor: "#2ECC71", borderWidth: 2 },
  headerTitle: { fontSize: 16, fontWeight: "bold" },
  headerStatus: { fontSize: 12, fontWeight: "600" },
  chatContainer: { padding: 20, paddingBottom: 40 },
  messageWrapper: { marginBottom: 20, maxWidth: "80%" },
  userWrapper: { alignSelf: "flex-end" },
  botWrapper: { alignSelf: "flex-start" },
  messageBubble: { paddingHorizontal: 15, paddingVertical: 12, borderRadius: 20 },
  messageText: { fontSize: 15, lineHeight: 22 },
  messageTime: { fontSize: 10, marginTop: 5, alignSelf: "flex-end" },
  typingBubble: { paddingVertical: 15, width: 60 },
  typingDots: { flexDirection: "row", justifyContent: "space-around" },
  dot: { width: 6, height: 6, borderRadius: 3 },
  inputBar: { flexDirection: "row", alignItems: "flex-end", padding: 15, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.05)" },
  input: { flex: 1, borderRadius: 25, paddingHorizontal: 20, paddingVertical: 12, maxHeight: 100, fontSize: 15, borderWidth: 1 },
  sendBtn: { marginLeft: 12, marginBottom: 2 },
  sendGradient: { width: 48, height: 48, borderRadius: 24, justifyContent: "center", alignItems: "center" },
});
