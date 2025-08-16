import { Button, View } from "react-native";

interface Props {
  title: string;
  onPress: () => void;
}

export const SignoutButoon = ({ title, onPress }: Props) => {
  return (
    <View style={{ margin: "auto" }}>
      <Button title={title} onPress={onPress} />
    </View>
  );
};
