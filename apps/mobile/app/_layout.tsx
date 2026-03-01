import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { AppProvider } from "@/context/app-context";

export default function Layout() {
  return (
    <AppProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerStyle: { backgroundColor: "#081426" }, headerTintColor: "#ecf2ff", contentStyle: { backgroundColor: "#081426" } }} />
    </AppProvider>
  );
}
