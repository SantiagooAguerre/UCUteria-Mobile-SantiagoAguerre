import React from "react";
import { View, Text, Linking, TouchableOpacity, StyleSheet } from "react-native";
import { FontAwesome } from '@expo/vector-icons';

export default function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <View style={styles.footer}>
            <View style={styles.iconContainer}>
                <TouchableOpacity onPress={() => Linking.openURL("https://www.instagram.com")}>
                    <FontAwesome name="instagram" size={30} color="#fff" style={styles.icon} />
                </TouchableOpacity>

                <TouchableOpacity onPress={() => Linking.openURL("https://x.com/home")}>
                    <FontAwesome name="twitter" size={30} color="#fff" style={styles.icon} />
                </TouchableOpacity>

                <TouchableOpacity onPress={() => Linking.openURL("https://www.twitch.tv/andressinco")}>
                    <FontAwesome name="twitch" size={30} color="#fff" style={styles.icon} />
                </TouchableOpacity>
            </View>

            <Text style={styles.text}>Copyright © {currentYear} UCUTERIA</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    footer: {
        backgroundColor: "#0f0f0f",
        padding: 28,
        width: "100%",
        alignItems: "center",
        justifyContent: "center",
    },
    iconContainer: {
        flexDirection: "row",
        justifyContent: "center",
        marginBottom: 8,
    },
    icon: {
        marginHorizontal: 8,
    },
    text: {
        color: "#fff",
        fontFamily: "monospace",
        textAlign: "center",
    },
});
