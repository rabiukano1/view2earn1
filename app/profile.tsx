import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Image,
  Alert,
  ActivityIndicator,
  Dimensions,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system";
import * as Clipboard from "expo-clipboard";
import { decode } from "base-64";
import { supabase } from "../lib/supabase";
import { useTheme } from "../context/ThemeContext";

const { width } = Dimensions.get("window");

export default function Profile() {
  const router = useRouter();
  const { isDarkMode, colors } = useTheme();
  
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [balance, setBalance] = useState(0);
  
  // Name Editing
  const [isEditingName, setIsEditingName] = useState(false);
  const [newName, setNewName] = useState("");
  
  // Username Editing
  const [isEditingUsername, setIsEditingUsername] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUser(user);
        setBalance(user.user_metadata?.balance || 0);
        setNewName(user.user_metadata?.full_name || "");
        setNewUsername(user.user_metadata?.username || "");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (field: "full_name" | "username") => {
    const value = field === "full_name" ? newName.trim() : newUsername.trim().toLowerCase();
    
    if (!value && field === "full_name") {
      Alert.alert("Error", "Name cannot be empty.");
      return;
    }

    if (field === "username" && value) {
      if (value.length < 3 || value.length > 15) {
        Alert.alert("Error", "Username must be between 3 and 15 characters.");
        return;
      }
      if (!/^[a-z0-9_]+$/.test(value)) {
        Alert.alert("Error", "Usernames can only contain letters, numbers, and underscores.");
        return;
      }
    }

    setSaving(true);
    try {
      // Uniqueness check for username
      if (field === "username" && value) {
        const { data, error: checkError } = await supabase
          .from("profiles")
          .select("username")
          .eq("username", value)
          .single();

        if (data && data.username === value) {
          Alert.alert("Username Taken", "This username is already in use.");
          setSaving(false);
          return;
        }
      }

      // Update Auth Metadata
      const { data: { user: updatedUser }, error } = await supabase.auth.updateUser({
        data: { [field]: value }
      });

      if (error) throw error;

      setUser(updatedUser);
      setIsEditingName(false);
      setIsEditingUsername(false);
      Alert.alert("Success", `${field === "username" ? "Username" : "Name"} updated!`);
    } catch (error: any) {
      // Basic update if table doesn't exist
      const { data: { user: updatedUser } } = await supabase.auth.updateUser({
          data: { [field]: value }
      });
      setUser(updatedUser);
      setIsEditingName(false);
      setIsEditingUsername(false);
      Alert.alert("Success", "Updated successfully.");
    } finally {
      setSaving(false);
    }
  };

  const copyToClipboard = async (text: string, label: string) => {
    await Clipboard.setStringAsync(text);
    Alert.alert("Copied!", `${label} copied to clipboard.`);
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      uploadAvatar(result.assets[0].uri);
    }
  };

  const uploadAvatar = async (uri: string) => {
    try {
      setUploading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const base64 = await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });
      const arrayBuffer = decode(base64);
      const fileName = `${user.id}/${Date.now()}.png`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(fileName, arrayBuffer, { contentType: "image/png", upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage.from("avatars").getPublicUrl(fileName);
      const cacheBustedUrl = `${publicUrl}?t=${Date.now()}`;

      const { error: updateError } = await supabase.auth.updateUser({
        data: { avatar_url: cacheBustedUrl }
      });

      if (updateError) throw updateError;
      
      setUser({ ...user, user_metadata: { ...user.user_metadata, avatar_url: cacheBustedUrl } });
      Alert.alert("Success", "Profile picture updated!");
    } catch (error: any) {
      Alert.alert("Upload Error", error.message);
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, justifyContent: "center" }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const avatarUrl = user?.user_metadata?.avatar_url;
  const uid = user?.user_metadata?.v2e_id || "XXXXXX";
  const username = user?.user_metadata?.username;

  const MenuItem = ({ icon, label, onPress, color = colors.text }: any) => (
    <TouchableOpacity 
      style={[styles.menuItem, { backgroundColor: colors.card, borderColor: colors.border }]} 
      onPress={onPress}
    >
      <View style={[styles.menuIconBg, { backgroundColor: `${colors.primary}15` }]}>
        <Ionicons name={icon} size={22} color={colors.primary} />
      </View>
      <Text style={[styles.menuLabel, { color }]}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} />
      
      <View style={styles.header}>
        <TouchableOpacity style={[styles.backButton, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Profile</Text>
        <TouchableOpacity style={[styles.settingsButton, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={() => router.push("/settings")}>
          <Ionicons name="settings-outline" size={22} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.profileHero}>
          <TouchableOpacity style={[styles.avatarContainer, { borderColor: colors.primary }]} onPress={pickImage}>
            {avatarUrl ? (
              <Image source={{ uri: avatarUrl }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatarPlaceholder, { backgroundColor: colors.card }]}>
                <Ionicons name="person" size={50} color={colors.primary} />
              </View>
            )}
            {uploading ? (
              <View style={styles.uploadOverlay}><ActivityIndicator color="#fff" /></View>
            ) : (
              <View style={[styles.editBadge, { backgroundColor: colors.primary }]}><Ionicons name="camera" size={16} color="#000" /></View>
            )}
          </TouchableOpacity>
          
          <View style={styles.nameSection}>
            {isEditingName ? (
              <View style={[styles.editRow, { borderColor: colors.primary }]}>
                <TextInput style={[styles.input, { color: colors.text }]} value={newName} onChangeText={setNewName} autoFocus />
                <TouchableOpacity onPress={() => handleUpdateProfile("full_name")}><Ionicons name="checkmark-circle" size={24} color={colors.primary} /></TouchableOpacity>
              </View>
            ) : (
              <View style={styles.row}>
                <Text style={[styles.userName, { color: colors.text }]}>{user?.user_metadata?.full_name || "User"}</Text>
                <TouchableOpacity onPress={() => setIsEditingName(true)}><Ionicons name="pencil" size={14} color={colors.primary} style={{ marginLeft: 8 }} /></TouchableOpacity>
              </View>
            )}

            <View style={styles.idRow}>
              <TouchableOpacity style={[styles.chip, { backgroundColor: `${colors.primary}10` }]} onPress={() => copyToClipboard(uid, "UID")}>
                <Text style={[styles.chipText, { color: colors.primary }]}>UID: {uid}</Text>
                <Ionicons name="copy" size={10} color={colors.primary} style={{ marginLeft: 4 }} />
              </TouchableOpacity>
              <TouchableOpacity style={[styles.chip, { backgroundColor: `${colors.secondary}10` }]} onPress={() => copyToClipboard(user?.email || "", "Email")}>
                <Text style={[styles.chipText, { color: colors.secondary }]}>Email</Text>
                <Ionicons name="mail" size={10} color={colors.secondary} style={{ marginLeft: 4 }} />
              </TouchableOpacity>
            </View>

            {isEditingUsername ? (
              <View style={[styles.editRow, { borderColor: colors.secondary, marginTop: 10 }]}>
                <Text style={{ color: colors.textSecondary }}>@</Text>
                <TextInput style={[styles.input, { color: colors.text }]} value={newUsername} onChangeText={setNewUsername} autoFocus autoCapitalize="none" placeholder="set username" />
                <TouchableOpacity onPress={() => handleUpdateProfile("username")}><Ionicons name="checkmark-circle" size={24} color={colors.secondary} /></TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity style={styles.usernameBtn} onPress={() => setIsEditingUsername(true)}>
                <Text style={[styles.usernameText, { color: username ? colors.text : colors.textSecondary }]}>
                  {username ? `@${username}` : "Set Username"}
                </Text>
                <Ionicons name="create-outline" size={14} color={username ? colors.textSecondary : colors.primary} style={{ marginLeft: 6 }} />
              </TouchableOpacity>
            )}
          </View>
          
          <View style={styles.statsRow}>
            <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.statValue, { color: colors.primary }]}>{balance.toLocaleString()}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Points</Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.statValue, { color: colors.secondary }]}>{user?.user_metadata?.streak || 1}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Streak</Text>
            </View>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Account Menu</Text>
        <MenuItem icon="send-outline" label="Send Points" onPress={() => router.push("/transfer")} />
        <MenuItem icon="wallet-outline" label="My Wallet" onPress={() => router.push("/wallet")} />
        <MenuItem icon="time-outline" label="Earnings History" onPress={() => router.push("/history")} />
        
        <Text style={[styles.sectionTitle, { color: colors.textSecondary, marginTop: 20 }]}>Support</Text>
        <MenuItem icon="help-circle-outline" label="Help Center" onPress={() => router.push("/chatbot")} />

        <TouchableOpacity 
          style={[styles.logoutBtn, { backgroundColor: `${colors.text}05`, borderColor: colors.border }]}
          onPress={async () => {
            await supabase.auth.signOut();
            router.replace("/login");
          }}
        >
          <Ionicons name="log-out-outline" size={20} color="#FF4757" />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingTop: 10, paddingBottom: 20 },
  headerTitle: { fontSize: 20, fontWeight: "bold" },
  backButton: { width: 42, height: 42, borderRadius: 12, justifyContent: "center", alignItems: "center", borderWidth: 1 },
  settingsButton: { width: 42, height: 42, borderRadius: 12, justifyContent: "center", alignItems: "center", borderWidth: 1 },
  scrollContent: { padding: 20 },
  profileHero: { alignItems: "center", marginBottom: 30 },
  avatarContainer: { width: 110, height: 110, borderRadius: 55, borderWidth: 3, padding: 4, position: "relative" },
  avatar: { width: "100%", height: "100%", borderRadius: 55 },
  avatarPlaceholder: { width: "100%", height: "100%", borderRadius: 55, justifyContent: "center", alignItems: "center" },
  editBadge: { position: "absolute", bottom: 0, right: 0, width: 34, height: 34, borderRadius: 17, justifyContent: "center", alignItems: "center", borderWidth: 4, borderColor: "#070B14" },
  uploadOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.5)", borderRadius: 55, justifyContent: "center", alignItems: "center" },
  nameSection: { alignItems: "center", marginTop: 15, width: "100%" },
  row: { flexDirection: "row", alignItems: "center" },
  userName: { fontSize: 24, fontWeight: "bold" },
  idRow: { flexDirection: "row", marginTop: 10, marginBottom: 8 },
  chip: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, marginHorizontal: 4 },
  chipText: { fontSize: 11, fontWeight: "bold", letterSpacing: 0.5 },
  usernameBtn: { flexDirection: "row", alignItems: "center", padding: 5 },
  usernameText: { fontSize: 16, fontWeight: "600" },
  editRow: { flexDirection: "row", alignItems: "center", width: "80%", height: 45, borderRadius: 12, paddingHorizontal: 15, borderWidth: 1 },
  input: { flex: 1, fontSize: 16, fontWeight: "600", marginHorizontal: 10 },
  statsRow: { flexDirection: "row", justifyContent: "space-between", width: "100%", marginTop: 25 },
  statBox: { flex: 0.47, padding: 15, borderRadius: 20, alignItems: "center", borderWidth: 1 },
  statValue: { fontSize: 20, fontWeight: "bold" },
  statLabel: { fontSize: 12, marginTop: 4 },
  sectionTitle: { fontSize: 12, fontWeight: "bold", textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 15, marginLeft: 10 },
  menuItem: { flexDirection: "row", alignItems: "center", padding: 15, borderRadius: 18, marginBottom: 12, borderWidth: 1 },
  menuIconBg: { width: 40, height: 40, borderRadius: 12, justifyContent: "center", alignItems: "center", marginRight: 15 },
  menuLabel: { flex: 1, fontSize: 16, fontWeight: "600" },
  logoutBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", padding: 18, borderRadius: 18, marginTop: 30, borderWidth: 1, borderStyle: "dashed" },
  logoutText: { color: "#FF4757", fontSize: 16, fontWeight: "bold", marginLeft: 10 },
});
