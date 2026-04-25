import { View, Text, StyleSheet, Dimensions } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import type { Restaurant } from "@/types";

const { width } = Dimensions.get("window");
const SWIPE_THRESHOLD = width * 0.25;

type Props = {
  restaurant: Restaurant;
  onSwipe: (dir: "right" | "left") => void;
  zIndex: number;
};

export function SwipeCard({ restaurant, onSwipe, zIndex }: Props) {
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);

  const pan = Gesture.Pan()
    .onUpdate((e) => {
      tx.value = e.translationX;
      ty.value = e.translationY;
    })
    .onEnd(() => {
      if (Math.abs(tx.value) > SWIPE_THRESHOLD) {
        const dir = tx.value > 0 ? "right" : "left";
        tx.value = withTiming(tx.value > 0 ? width * 1.5 : -width * 1.5, { duration: 200 }, () => {
          runOnJS(onSwipe)(dir);
        });
      } else {
        tx.value = withSpring(0);
        ty.value = withSpring(0);
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: tx.value },
      { translateY: ty.value },
      { rotate: `${(tx.value / width) * 15}deg` },
    ],
  }));

  const yesStyle = useAnimatedStyle(() => ({ opacity: Math.max(0, tx.value / 100) }));
  const noStyle = useAnimatedStyle(() => ({ opacity: Math.max(0, -tx.value / 100) }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.card, { zIndex }, animatedStyle]}>
        <Animated.View style={[styles.badge, styles.yes, yesStyle]}>
          <Text style={styles.badgeText}>YES</Text>
        </Animated.View>
        <Animated.View style={[styles.badge, styles.no, noStyle]}>
          <Text style={styles.badgeText}>NOPE</Text>
        </Animated.View>
        <View style={styles.placeholder} />
        <View style={styles.info}>
          <Text style={styles.name}>{restaurant.name}</Text>
          {restaurant.cuisine && <Text style={styles.cuisine}>{restaurant.cuisine}</Text>}
          <View style={styles.meta}>
            {restaurant.rating != null && <Text style={styles.metaText}>★ {restaurant.rating.toFixed(1)}</Text>}
            {restaurant.priceLevel != null && <Text style={styles.metaText}>{"$".repeat(restaurant.priceLevel)}</Text>}
            {restaurant.distanceMeters != null && (
              <Text style={styles.metaText}>{(restaurant.distanceMeters / 1000).toFixed(1)} km</Text>
            )}
          </View>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  card: {
    position: "absolute",
    width: width - 40,
    height: "85%",
    backgroundColor: "white",
    borderRadius: 20,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
    overflow: "hidden",
  },
  placeholder: { flex: 1, backgroundColor: "#ffe8e9" },
  info: { padding: 20, gap: 6 },
  name: { fontSize: 26, fontWeight: "700" },
  cuisine: { fontSize: 16, color: "#666" },
  meta: { flexDirection: "row", gap: 16, marginTop: 8 },
  metaText: { fontSize: 14, color: "#444" },
  badge: {
    position: "absolute",
    top: 40,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 4,
    zIndex: 10,
  },
  yes: { right: 30, borderColor: "#3ad29f", transform: [{ rotate: "-15deg" }] },
  no: { left: 30, borderColor: "#ff5a5f", transform: [{ rotate: "15deg" }] },
  badgeText: { fontSize: 24, fontWeight: "800", color: "#222" },
});
