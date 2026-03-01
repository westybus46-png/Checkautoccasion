import { router } from "expo-router";
import React, { useState } from "react";
import { Alert } from "react-native";
import { apiFetch } from "@/api/client";
import { Button, Card, Input, Label, Notice, Screen } from "@/components/ui";
import { useAppContext } from "@/context/app-context";
import { setLatestReport } from "@/utils/report-store";

export default function SearchModelScreen() {
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const { token } = useAppContext();

  const onAnalyze = async () => {
    try {
      const result = await apiFetch(`/report?make=${encodeURIComponent(make)}&model=${encodeURIComponent(model)}&year=${year}&device_id=expo-device`, {}, token ?? undefined);
      setLatestReport(result);
      router.push("/result");
    } catch (error) {
      Alert.alert("Erreur", String(error));
    }
  };

  return (
    <Screen>
      <Card>
        <Label>Recherche modèle</Label>
        <Input value={make} onChangeText={setMake} placeholder="Marque" />
        <Input value={model} onChangeText={setModel} placeholder="Modèle" />
        <Input value={year} onChangeText={setYear} placeholder="Année" keyboardType="number-pad" />
        <Button title="Analyser" onPress={onAnalyze} />
      </Card>
      <Notice />
    </Screen>
  );
}
