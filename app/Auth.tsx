import { useState } from "react";
import { supabase } from "../src/lib/supabase";
import { Alert, Button, Text, TextInput, View } from "react-native";
import { Session } from "@supabase/supabase-js";
import { SafeAreaView } from "react-native-safe-area-context";

interface Props {
  onLogin: () => void;
}

export default function AuthScreen({ onLogin }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignup, setIsSignup] = useState<boolean>(false);
  const [error, setError] = useState("");

  const handleAuth = async () => {
    setError("email,passwordを確認してください");
    if (isSignup) {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setError(error.message);
        Alert.alert("");
      } else onLogin();
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setError(error.message);
        Alert.alert("email,passwordを確認してください");
      } else onLogin();
    }
  };
  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, alignSelf: "center" }}>
      <Text>{isSignup ? "新規登録" : "ログイン"}</Text>
      {error && <Text>{error}</Text>}
      <TextInput
        placeholder="メールアドレス"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        placeholder="パスワード"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      <Button title={isSignup ? "登録" : "ログイン"} onPress={handleAuth} />
      <Button
        title={isSignup ? "ログインに切り替え" : "新規登録に切り替え"}
        onPress={() => setIsSignup(!isSignup)}
      />
    </SafeAreaView>
  );
}
