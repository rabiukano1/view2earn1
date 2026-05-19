import "react-native-url-polyfill/auto";
import * as SecureStore from "expo-secure-store";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_KEY;

// SecureStore has a 2048 byte limit on Android. 
// This adapter chunks the data to bypass that limit securely.
const LargeSecureStoreAdapter = {
  getItem: async (key: string) => {
    try {
      const count = await SecureStore.getItemAsync(`${key}_count`);
      if (!count) return await SecureStore.getItemAsync(key);
      
      let finalValue = "";
      for (let i = 0; i < parseInt(count); i++) {
        const chunk = await SecureStore.getItemAsync(`${key}_${i}`);
        finalValue += chunk || "";
      }
      return finalValue;
    } catch (e) {
      return null;
    }
  },
  setItem: async (key: string, value: string) => {
    try {
      // 2000 bytes to be safe
      const CHUNK_SIZE = 2000;
      if (value.length <= CHUNK_SIZE) {
        await SecureStore.deleteItemAsync(`${key}_count`);
        return await SecureStore.setItemAsync(key, value);
      }

      const chunks = Math.ceil(value.length / CHUNK_SIZE);
      await SecureStore.setItemAsync(`${key}_count`, chunks.toString());
      
      for (let i = 0; i < chunks; i++) {
        const chunk = value.substring(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
        await SecureStore.setItemAsync(`${key}_${i}`, chunk);
      }
    } catch (e) {
      console.error("SecureStore Save Error:", e);
    }
  },
  removeItem: async (key: string) => {
    const count = await SecureStore.getItemAsync(`${key}_count`);
    if (count) {
      for (let i = 0; i < parseInt(count); i++) {
        await SecureStore.deleteItemAsync(`${key}_${i}`);
      }
      await SecureStore.deleteItemAsync(`${key}_count`);
    }
    await SecureStore.deleteItemAsync(key);
  },
};

export const supabase = createClient(supabaseUrl || "", supabaseAnonKey || "", {
  auth: {
    storage: LargeSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
