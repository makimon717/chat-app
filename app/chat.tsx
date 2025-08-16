import "react-native-url-polyfill/auto";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import {
  Alert,
  Button,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useEffect, useState } from "react";
import { supabase } from "../src/lib/supabase";
import { Session } from "@supabase/supabase-js";
import { SignoutButoon } from "../components/SignoutButton";

interface Message {
  id: number;
  content: string;
  created_at: string;
  user_id: string;
}

interface Props {
  session: Session;
}

export default function Chat({ session }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");

  useEffect(() => {
    fetchMessage();
    const subscription = supabase
      // 通路を作る　通路名
      .channel("public:messages")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload) => {
          const newMessage = payload.new as Message;
          // 現在の配列に新しいメッセージを上に持ってくるための操作
          setMessages((prev) => [newMessage, ...prev]);
        }
      )
      // リアルタイムで監視を開始する操作
      .subscribe();
    // アンマウント時に通路を閉じる
    return () => {
      supabase.removeChannel(subscription);
    };
  }, []);

  const fetchMessage = async () => {
    const { data } = await supabase
      .from("messages")
      .select("*")
      // メッセージを新しい順にする　古い順はascending:true
      .order("created_at", { ascending: false });
    if (data) setMessages(data as Message[]);
  };

  const sendMessage = async () => {
    if (input.trim() === "") return;
    await supabase
      .from("messages")
      .insert({ content: input, user_id: session.user.id });
    setInput("");
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.log("ログアウト失敗:", error.message);
    } else {
      console.log("ログアウトしました");
      Alert.alert("ログアウトしました。");
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["bottom", "top"]}>
      <SignoutButoon title={"ログアウト"} onPress={signOut} />
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="メッセージを入力"
        />
        <Button title="送信" onPress={sendMessage} />
      </View>
      <View style={{ flex: 1, marginTop: 50 }}>
        <FlatList
          data={messages}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <Text
              style={
                item.user_id === session.user.id
                  ? [
                      styles.message,
                      { alignSelf: "flex-end", backgroundColor: "blue" },
                    ]
                  : [
                      styles.message,
                      { alignSelf: "flex-start", backgroundColor: "black" },
                    ]
              }
            >
              {item.user_id === session.user.id ? "🟢" : "⚪"}
              {item.content}
            </Text>
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 10,
  },
  inputContainer: {
    marginTop: 50,
    flexDirection: "row",
    alignItems: "center",
  },
  message: {
    padding: 5,
    fontSize: 16,
    marginVertical: 4,
    borderRadius: 30,
    color: "white",
    maxWidth: "70%",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#aaa",
    padding: 8,
    marginRight: 8,
  },
});
