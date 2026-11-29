import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

import * as api from "./api";

interface AuthValue {
  user: api.Me | null;
  loading: boolean;
  logIn: (email: string, password: string) => Promise<api.Me>;
  signUp: (email: string, password: string, username: string) => Promise<api.Me>;
  logOut: () => void;
  setAvatar: (avatar: string) => Promise<void>;
  isSaved: (key: string) => boolean;
  toggleSaved: (key: string) => void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<api.Me | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    if (!api.getSession()) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const me = await api.fetchMe();
      setUser(me);
      return me;
    } catch {
      api.saveSession(null);
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const finishLogin = async () => {
    const me = await loadUser();
    if (!me) throw new Error("Couldn't load your profile, try again.");
    return me;
  };

  const logIn = async (email: string, password: string) => {
    await api.logIn(email, password);
    return finishLogin();
  };

  const signUp = async (email: string, password: string, username: string) => {
    await api.signUp(email, password, username);
    return finishLogin();
  };

  const logOut = () => {
    api.saveSession(null);
    setUser(null);
  };

  const setAvatar = async (avatar: string) => {
    await api.updateAvatar(avatar);
    setUser((prev) => (prev ? { ...prev, avatar } : prev));
  };

  const isSaved = (key: string) => !!user?.saved.includes(key);

  const toggleSaved = (key: string) => {
    if (!user) return;
    const wasSaved = user.saved.includes(key);

    // update the star right away, then put it back if the request fails
    setUser((prev) =>
      prev && {
        ...prev,
        saved: wasSaved ? prev.saved.filter((k) => k !== key) : [...prev.saved, key],
      }
    );

    const request = wasSaved ? api.unsaveEquipment(key) : api.saveEquipment(key);
    request.catch(() => loadUser());
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, logIn, signUp, logOut, setAvatar, isSaved, toggleSaved }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth needs to be inside <AuthProvider>");
  return value;
}
