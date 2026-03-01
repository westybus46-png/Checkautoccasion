import { router } from "expo-router";
import React, { useState } from "react";
import { Alert } from "react-native";
import { apiFetch } from "@/api/client";
import { Button, Card, Input, Label, Notice, Screen } from "@/components/ui";
import { useAppContext } from "@/context/app-context";
import { setLatestReport } from "@/utils/report-store";

export default function SearchVinScreen() {
  const [vin, setVin] = useState("");
  const { token } = useAppContext();
  const [loading, setLoading] = useState(false);

  const onAnalyze = async () => {
    setLoading(true);
    try {
      const result = await apiFetch(`/report?vin=${encodeURIComponent(vin)}&device_id=expo-device`, {}, token ?? undefined);
      setLatestReport(result);
      router.push("/result");
    } catch (error) {
      Alert.alert("Erreur", String(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Card>
        <Label>Recherche VIN</Label>
        <Input value={vin} onChangeText={setVin} placeholder="Ex: VF1AAAAA..." autoCapitalize="characters" maxLength={17} />
        <Button title={loading ? "Analyse..." : "Analyser"} onPress={onAnalyze} />
      </Card>
      <Notice />
    </Screen>
  );
}
