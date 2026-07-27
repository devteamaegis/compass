import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AuthContext } from "./AuthContext";
import * as service from "../services/studentService";
import { generateRoadmap, roadmapProgress } from "../lib/roadmap";

// Single source of truth for who is signed in and what Compass knows about them.
// Every personalized surface reads from here, so a profile edit updates the
// dashboard, roadmap, opportunity feed, and mentor matches at once.

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Mirrors `profile` but updates synchronously. Two quick clicks — checking off
  // two tasks in a row — would otherwise both read the same stale state and the
  // second would overwrite the first.
  const profileRef = useRef(null);

  const commitProfile = useCallback((next) => {
    profileRef.current = next;
    setProfile(next);
  }, []);

  useEffect(() => {
    const unsubscribe = service.subscribeToAuth(async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          commitProfile(await service.loadProfile(nextUser.uid));
        } catch (err) {
          console.error("[Compass] Couldn't load profile:", err);
          commitProfile(null);
        }
      } else {
        commitProfile(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, [commitProfile]);

  /**
   * Create the account and seed its profile into context in one step, so the
   * onboarding gate sees a real profile immediately instead of racing the auth
   * listener against the profile write.
   */
  const register = useCallback(
    async (form) => {
      const { user: nextUser, profile: nextProfile } = await service.signUp(form);
      setUser(nextUser);
      commitProfile(nextProfile);
      return nextUser;
    },
    [commitProfile]
  );

  /** Write a patch to the backing store and reflect it locally without a round trip. */
  const updateProfile = useCallback(
    async (patch) => {
      if (!user) return;
      const base = profileRef.current || service.emptyProfile(user);
      commitProfile({ ...base, ...patch });
      await service.saveProfile(user.uid, patch);
    },
    [user, commitProfile]
  );

  /** Toggle membership in one of the profile's id arrays (tasks, saved opps...). */
  const toggleInList = useCallback(
    async (key, id) => {
      const current = profileRef.current?.[key] || [];
      const next = current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id];
      await updateProfile({ [key]: next });
    },
    [updateProfile]
  );

  const signOut = useCallback(async () => {
    await service.signOut();
    setUser(null);
    commitProfile(null);
  }, [commitProfile]);

  // Recomputed from the profile rather than stored, so it can never go stale
  // relative to what the student has told us.
  const roadmap = useMemo(
    () => (profile?.onboardingComplete ? generateRoadmap(profile) : null),
    [profile]
  );

  const progress = useMemo(
    () => (roadmap ? roadmapProgress(roadmap, profile?.completedTasks || []) : null),
    [roadmap, profile]
  );

  const value = useMemo(
    () => ({
      user,
      profile,
      loading,
      roadmap,
      progress,
      register,
      updateProfile,
      toggleInList,
      signOut,
      // A signed-in user with no profile document still needs onboarding —
      // treating that as "done" is what let students reach an empty dashboard.
      needsOnboarding: Boolean(user && !profile?.onboardingComplete),
    }),
    [user, profile, loading, roadmap, progress, register, updateProfile, toggleInList, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
