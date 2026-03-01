import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

interface AppContextState {
  token: string | null;
  setToken: (token: string | null) => void;
  premium: boolean;
  setPremium: (v: boolean) => void;
  admobEnabled: boolean;
}

const AppContext = createContext<AppContextState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [token, setTokenState] = useState<string | null>(null);
  const [premium, setPremium] = useState(false);
  const admobEnabled = process.env.EXPO_PUBLIC_ADMOB_ENABLED === "true";

  useEffect(() => {
    AsyncStorage.getItem("auth_token").then((value) => setTokenState(value));
  }, []);

  const setToken = (value: string | null) => {
    setTokenState(value);
    if (value) AsyncStorage.setItem("auth_token", value);
    else AsyncStorage.removeItem("auth_token");
  };

  const context = useMemo(() => ({ token, setToken, premium, setPremium, admobEnabled }), [token, premium, admobEnabled]);

  return <AppContext.Provider value={context}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("AppContext missing");
  return ctx;
}
