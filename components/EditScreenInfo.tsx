import React from "react";
import { StyleSheet } from "react-native";
import { Text, View } from "./Themed";

type Props = {
  path?: string;
};

export default function EditScreenInfo({ path }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        Open up this screen to start working on it!
      </Text>
      {path && (
        <Text style={styles.pathText}>Editing file: {path}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    marginHorizontal: 50,
  },
  text: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 10,
  },
  pathText: {
    fontSize: 14,
    fontStyle: "italic",
    color: "#6b7280",
  },
});

