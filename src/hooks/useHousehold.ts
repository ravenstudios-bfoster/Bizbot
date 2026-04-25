import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/firebase/config";
import type { UserProfile, Household } from "@/types";

export function useHousehold(uid: string | undefined) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [household, setHousehold] = useState<Household | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      setProfile(null);
      setHousehold(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsubUser = onSnapshot(doc(db, "users", uid), (snap) => {
      const data = snap.data() as UserProfile | undefined;
      setProfile(data ?? null);
      setLoading(false);
    });
    return unsubUser;
  }, [uid]);

  useEffect(() => {
    if (!profile?.householdId) {
      setHousehold(null);
      return;
    }
    const unsub = onSnapshot(doc(db, "households", profile.householdId), (snap) => {
      const data = snap.data() as Household | undefined;
      setHousehold(data ? { ...data, id: snap.id } : null);
    });
    return unsub;
  }, [profile?.householdId]);

  return { profile, household, loading };
}
