import { useEffect, useState } from "react";
import { View, Text, StyleSheet, Pressable, ActivityIndicator } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/firebase/config";
import { useAuth } from "@/hooks/useAuth";
import { useHousehold } from "@/hooks/useHousehold";
import { recordSwipe, setSessionMatched, detectMatch } from "@/services/sessions";
import { SwipeCard } from "@/components/SwipeCard";
import type { Restaurant, SwipeDirection } from "@/types";

export default function Session() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { household } = useHousehold(user?.uid);

  const [candidates, setCandidates] = useState<Restaurant[]>([]);
  const [swipes, setSwipes] = useState<Record<string, Record<string, SwipeDirection>>>({});
  const [matched, setMatched] = useState<Restaurant | null>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!household || !id) return;
    const unsub = onSnapshot(doc(db, "households", household.id, "sessions", id), (snap) => {
      const data = snap.data();
      if (!data) return;
      setCandidates(data.candidates ?? []);
      setSwipes(data.swipes ?? {});
      if (data.status === "matched" && data.matchedPlaceId) {
        const match = (data.candidates ?? []).find((c: Restaurant) => c.placeId === data.matchedPlaceId);
        if (match) setMatched(match);
      }
    });
    return unsub;
  }, [household?.id, id]);

  useEffect(() => {
    if (!household || !id || matched) return;
    const m = detectMatch(swipes, household.members);
    if (m) {
      setSessionMatched(household.id, id, m).catch(() => {});
    }
  }, [swipes, household, id, matched]);

  const onSwipe = async (dir: SwipeDirection) => {
    if (!user || !household || !id) return;
    const r = candidates[index];
    if (!r) return;
    setIndex((i) => i + 1);
    await recordSwipe(household.id, id, user.uid, r.placeId, dir);
  };

  if (matched) {
    return (
      <View style={styles.container}>
        <Text style={styles.matchTitle}>It's a match!</Text>
        <Text style={styles.matchName}>{matched.name}</Text>
        {matched.cuisine && <Text style={styles.matchCuisine}>{matched.cuisine}</Text>}
        <Pressable style={styles.button} onPress={() => router.replace("/")}>
          <Text style={styles.buttonText}>Done</Text>
        </Pressable>
      </View>
    );
  }

  if (candidates.length === 0) {
    return (
      <View style={styles.container}>
        <ActivityIndicator />
      </View>
    );
  }

  if (index >= candidates.length) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>No more options</Text>
        <Text style={styles.subtitle}>Waiting for your partner, or try again.</Text>
        <Pressable style={styles.button} onPress={() => router.replace("/")}>
          <Text style={styles.buttonText}>Back</Text>
        </Pressable>
      </View>
    );
  }

  const visible = candidates.slice(index, index + 3).reverse();

  return (
    <View style={styles.container}>
      <View style={styles.deck}>
        {visible.map((r, i) => (
          <SwipeCard
            key={r.placeId}
            restaurant={r}
            zIndex={i}
            onSwipe={i === visible.length - 1 ? onSwipe : () => {}}
          />
        ))}
      </View>
      <Text style={styles.counter}>
        {index + 1} / {candidates.length}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20 },
  deck: { flex: 1, width: "100%", alignItems: "center", justifyContent: "center" },
  counter: { fontSize: 14, color: "#888", padding: 8 },
  title: { fontSize: 24, fontWeight: "700" },
  subtitle: { fontSize: 16, color: "#666", marginVertical: 12 },
  matchTitle: { fontSize: 36, fontWeight: "800", color: "#3ad29f" },
  matchName: { fontSize: 28, fontWeight: "700", marginTop: 12 },
  matchCuisine: { fontSize: 18, color: "#666", marginBottom: 24 },
  button: { backgroundColor: "#ff5a5f", paddingHorizontal: 32, paddingVertical: 14, borderRadius: 30, marginTop: 16 },
  buttonText: { color: "white", fontSize: 16, fontWeight: "600" },
});
