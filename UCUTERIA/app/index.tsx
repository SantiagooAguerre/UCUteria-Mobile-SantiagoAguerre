import React from "react";
import { Dimensions, ImageBackground, ScrollView, StyleSheet, Text, View } from "react-native";
import Footer from "./components/Footer";
import Menu from "./components/Menu";
import NavBar from "./components/NavBar";

const { height: screenHeight } = Dimensions.get("window");

export default function Index() {
    return (
        <ScrollView style={styles.container}>
            <ImageBackground source={require("./fondo.jpg")} style={styles.background} resizeMode="cover">
                <View style={styles.overlay}>
                    <View style={styles.navbarContainer}>
                        <NavBar />
                    </View>
                    <View style={styles.content}>
                        <Text style={styles.title}>Bienvenido a la UCUTERIA</Text>
                    </View>
                </View>
            </ImageBackground>

            <View style={styles.menuSection}>
                <Menu />
            </View>

            <Footer />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#8f7b6b",
    },
    background: {
        height: screenHeight * 1,
        width: "100%",
    },
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.4)",
        justifyContent: "space-between",
    },
    navbarContainer: {
        backgroundColor: "rgba(0,0,0,0.6)",
        paddingTop: 5,
        zIndex: 10,
    },
    content: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    title: {
        color: "white",
        fontSize: 28,
        fontWeight: "bold",
        textAlign: "center",
        paddingHorizontal: 20,
    },
    menuSection: {
        backgroundColor: "#111827",
        paddingVertical: 40,
        paddingHorizontal: 15,
    },
});
