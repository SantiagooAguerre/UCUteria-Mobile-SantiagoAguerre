import React, { useState } from "react";
import { View, Text, TouchableOpacity, Image, StyleSheet } from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import { useRouter } from "expo-router";

export default function NavBar() {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const router = useRouter();

  const toggleMenu = () => setMenuAbierto(!menuAbierto);

  return (
    <View style={styles.navbar}>
      <View style={styles.row}>
        <Image source={require("../logo.png")} style={styles.logo} />

        <View style={styles.iconContainer}>
          <TouchableOpacity style={styles.iconButton} onPress={toggleMenu}>
            <FontAwesome name={menuAbierto ? "close" : "bars"} size={28} color="#fff"/>
          </TouchableOpacity>

          {menuAbierto && (
            <View style={styles.dropdown}>
              <TouchableOpacity style={styles.menuItem} onPress={() => router.push("/")}>
                <Text style={styles.menuText}>Inicio</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuItem} onPress={() => router.push("./screens/Cart.tsx")}>
                <Text style={styles.menuText}>Menú</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuItem} onPress={() => { setMenuAbierto(false); router.push("/screens/Cart"); }}>
                <FontAwesome name="shopping-cart" size={18} color="#fff" />
                <Text style={styles.menuText}> Carrito</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  navbar: {
    backgroundColor: "rgb(77 66 57 / var(--tw-bg-opacity, 1))",
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderBottomColor: "rgba(255,255,255,0.3)",
    borderBottomWidth: 1,
    position: "relative",
    zIndex: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  logo: {
    height: 50,
    width: 120,
    resizeMode: "contain",
  },
  iconContainer: {
    flexDirection: "row",
    alignItems: "center",
    position: "relative",
  },
  iconButton: {
    padding: 8,
  },
  dropdown: {
    position: "absolute",
    top: 45,
    right: 0,
    backgroundColor: "#352b2bff",
    borderRadius: 12,
    width: 180,
    paddingVertical: 5,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
    zIndex: 20,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 15,
  },
  menuText: {
    color: "#ffffffff",
    fontSize: 16,
    marginLeft: 6,
  },
});
