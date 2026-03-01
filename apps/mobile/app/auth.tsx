import { router } from "expo-router";
import React, { useState } from "react";
import { Text } from "react-native";
import { Button, Card, Input, Label, Notice, Screen } from "@/components/ui";
import { useAppContext } from "@/context/app-context";

export default function AuthScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { setToken } = useAppContext();

  const fakeLogin = () => {
    if (email && password) {
      setToken("demo_token");
      router.replace("/home");
    }
  };

  return (
    <Screen>
      <Card>
        <Label>Connexion / Inscription</Label>
        <Input placeholder="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <Input placeholder="Mot de passe" secureTextEntry value={password} onChangeText={setPassword} />
        <Button title="Se connecter" onPress={fakeLogin} />
        <Button title="Continuer en invité" onPress={() => router.replace("/home")} />
        <Text style={{ color: "#90a3c0" }}>Le mode invité applique le quota via device + IP.</Text>
      </Card>
      <Notice />
    </Screen>
  );
}
