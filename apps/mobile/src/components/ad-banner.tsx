import React from "react";
import { Text, View } from "react-native";
import { BannerAd, BannerAdSize, TestIds } from "react-native-google-mobile-ads";
import { useAppContext } from "@/context/app-context";
import { colors } from "@/theme/colors";

export function AdBanner() {
  const { premium, admobEnabled } = useAppContext();
  if (premium || !admobEnabled) return null;

  return (
    <View style={{ alignItems: "center", marginVertical: 8 }}>
      <Text style={{ color: colors.muted, marginBottom: 4 }}>Publicité (version gratuite)</Text>
      <BannerAd unitId={TestIds.BANNER} size={BannerAdSize.ADAPTIVE_BANNER} />
    </View>
  );
}
