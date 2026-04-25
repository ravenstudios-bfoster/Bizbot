import { View, Text, Pressable, StyleSheet, Alert, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useHousehold } from "@/hooks/useHousehold";
import { useLocation } from "@/hooks/useLocation";
import { fetchNearbyRestaurants } from "@/services/places";
import { rankRestaurants } from "@/services/ranking";
import { createSession } from "@/services/sessions";
import { collection, getDocs, query, orderBy, limit } from "firebase/firestore";
import { db } from "@/firebase/config";
import type { Meal } from "@/types";

export default function Decide() {
  const router = useRouter();
  const { user } = useAuth();
  const { profile, household } = useHousehold(user?.uid);
  const { coords, error: locError, loading: locLoading } = useLocation();
  const [busy, setBusy] = useState(false);

  const start = async () => {
    if (!user || !household || !coords) return;
    setBusy(true);
    try {
      const restaurants = await fetchNearbyRestaurants(coords);
      const mealsSnap = await getDocs(
        query(collection(db, "households", household.id, "meals"), orderBy("eatenAt", "desc"), limit(100))
      );
      const meals = mealsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as Meal[];
      const ranked = rankRestaurants(restaurants, meals).slice(0, 20);
      const sessionId = await createSession(household.id, user.uid, coords, ranked);
      router.push(`/session/${sessionId}`);
    } catch (e: any) {
      Alert.alert("Could not start session", e?.message ?? "Unknown error");
    } finally {
      setBusy(false);
    }
  };

  if (!profile?.householdId) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Pair up first</Text>
        <Text style={styles.subtitle}>Connect with your partner to decide together.</Text>
        <Pressable style={styles.button} onPress={() => router.push("/pair")}>
          <Text style={styles.buttonText}>Set up couple</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>What's for dinner?</Text>
      <Text style={styles.subtitle}>
        {locLoading
          ? "Finding your location…"
          : locError
          ? locError
          : coords
          ? "Ready to swipe."
          : "No location yet."}
      </Text>
      <Pressable
        style={[styles.button, (!coords || busy) && styles.buttonDisabled]}
        onPress={start}
        disabled={!coords || busy}
      >
        {busy ? <ActivityIndicator color="white" /> : <Text style={styles.buttonText}>Start swiping</Text>}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24, gap: 12 },
  title: { fontSize: 32, fontWeight: "700" },
  subtitle: { fontSize: 16, color: "#666", textAlign: "center", marginBottom: 24 },
  button: { backgroundColor: "#ff5a5f", paddingHorizontal: 32, paddingVertical: 16, borderRadius: 30 },
  buttonDisabled: { backgroundColor: "#ccc" },
  buttonText: { color: "white", fontSize: 18, fontWeight: "600" },
});
