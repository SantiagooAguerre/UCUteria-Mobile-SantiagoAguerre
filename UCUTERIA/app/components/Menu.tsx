import React, { useState, useMemo, useEffect } from "react";
import { View, Text, StyleSheet, TextInput, FlatList, Image, TouchableOpacity, Alert } from "react-native";
import { Picker } from "@react-native-picker/picker";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface Product {
    id: string;
    name: string;
    category: string;
    desc?: string;
    price: number;
    img: any;
}

export default function Menu({ navigation }: any) {
    const [products, setProducts] = useState<Product[]>([]);
    const [filterPrice, setFilterPrice] = useState<string>("");
    const [filterCategory, setFilterCategory] = useState<string>("");
    const [search, setSearch] = useState<string>("");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch("http://localhost:3001/products");
                const data = await response.json();
                const mappedData = data.map((item: { img: any }) => ({
                    ...item,
                    img: getImage(item.img),
                }));
                setProducts(mappedData);
            } catch (error) {
                console.error("Error al cargar productos:", error);
            }
        };
        fetchData();
    }, []);

    const getImage = (path: any) => {
        switch (path) {
            case "../img/Espresso.jpg":
                return require("../img/Espresso.jpg");
            case "../img/Latte.jpg":
                return require("../img/Latte.jpg");
            case "../img/te.jpeg":
                return require("../img/te.jpeg");
            case "../img/techai.jpg":
                return require("../img/techai.jpg");
            case "../img/medialuna.jpg":
                return require("../img/medialuna.jpg");
            case "../img/TortaChoc.jpg":
                return require("../img/TortaChoc.jpg");
            case "../img/sandwichjam.jpg":
                return require("../img/sandwichjam.jpg");
            case "../img/veggie.jpeg":
                return require("../img/veggie.jpeg");
            default:
                return require("../img/Espresso.jpg");
        }
    };

    const addToCart = async (item: Product) => {
        try {
            const cartData = await AsyncStorage.getItem("cart");
            const cart = cartData ? JSON.parse(cartData) : [];
            const existingItem = cart.find((p: Product) => p.id === item.id);

            if (existingItem) {
                existingItem.quantity = (existingItem.quantity || 1) + 1;
            } else {
                cart.push({ ...item, quantity: 1 });
            }

            await AsyncStorage.setItem("cart", JSON.stringify(cart));
            Alert.alert("✅ Producto agregado al carrito");
        } catch (error) {
            console.error("Error guardando el carrito:", error);
        }
    };

    const filteredProducts = useMemo(() => {
        let result = products.filter(
            (p) =>
                p.name.toLowerCase().includes(search.toLowerCase()) &&
                (filterCategory === "" || p.category.toLowerCase() === filterCategory.toLowerCase())
        );

        switch (filterPrice) {
            case "menormayor":
                result.sort((a, b) => a.price - b.price);
                break;
            case "mayormenor":
                result.sort((a, b) => b.price - a.price);
                break;
            case "nombre":
                result.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case "nombrereves":
                result.sort((a, b) => b.name.localeCompare(a.name));
                break;
        }
        return result;
    }, [products, search, filterCategory, filterPrice]);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>MENÚ</Text>
            <Text style={styles.subtitle}>Aquí puedes encontrar una variedad de productos y servicios que ofrecemos.</Text>

            <Picker selectedValue={filterPrice} style={[styles.input, { color: 'white' }]} dropdownIconColor="white" onValueChange={(v) => setFilterPrice(v)}>
                <Picker.Item label="SIN FILTRO" value="" color="black" />
                <Picker.Item label="POR NOMBRE (A - Z)" value="nombre" color="black" />
                <Picker.Item label="POR NOMBRE (Z - A)" value="nombrereves" color="black" />
                <Picker.Item label="POR PRECIO (Mayor - Menor)" value="mayormenor" color="black" />
                <Picker.Item label="POR PRECIO (Menor - Mayor)" value="menormayor" color="black" />
            </Picker>

            <Picker selectedValue={filterCategory} style={[styles.input, { color: 'white' }]} dropdownIconColor="white" onValueChange={(v) => setFilterCategory(v)}>
                <Picker.Item label="TODOS LOS PRODUCTOS" value="" color="black" />
                <Picker.Item label="CAFÉ" value="Café" color="black" />
                <Picker.Item label="TÉ" value="Té" color="black" />
                <Picker.Item label="PASTELERÍA" value="Pastelería" color="black" />
                <Picker.Item label="SÁNDWICHES" value="Sándwiches" color="black" />
            </Picker>

            <TextInput style={styles.input} placeholder="Buscar..." placeholderTextColor="#ccc" value={search} onChangeText={setSearch} />

            <FlatList
                data={filteredProducts}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <View style={styles.card}>
                        <Image source={item.img} style={styles.image} />
                        <Text style={styles.productName}>{item.name}</Text>
                        <Text style={styles.category}>({item.category})</Text>
                        <Text style={styles.desc}>{item.desc}</Text>
                        <Text style={styles.price}>${item.price}</Text>
                        <TouchableOpacity style={styles.button} onPress={() => addToCart(item)}>
                            <Text style={styles.buttonText}>Agregar al carrito</Text>
                        </TouchableOpacity>
                    </View>
                )}
            />
        </View>
    );
}


const styles = StyleSheet.create({
    container: {
        margin: 16,
    },
    title: {
        color: "white",
        textAlign: "center",
        fontSize: 28,
        fontWeight: "bold",
        marginBottom: 6,
    },
    subtitle: {
        color: "white",
        textAlign: "center",
        fontSize: 14,
        marginBottom: 10,
    },
    input: {
        backgroundColor: "transparent",
        color: "#ccc",
        borderColor: "white",
        borderWidth: 1,
        borderRadius: 8,
        padding: 10,
        marginVertical: 8,
    },
    card: {
        backgroundColor: "#1f2937",
        borderRadius: 12,
        marginVertical: 10,
        padding: 12,
        shadowColor: "#000",
        shadowOpacity: 0.2,
        shadowRadius: 4,
        alignItems: 'center'
    },
    image: {
        width: "100%",
        height: 300,
        borderRadius: 12,
        marginBottom: 10,
    },
    productName: {
        fontSize: 20,
        fontWeight: "bold",
        textAlign: "center",
        color: "#fff"
    },
    category: {
        textAlign: "center",
        color: "#868686ff",
        marginBottom: 4,
    },
    desc: {
        textAlign: "center",
        marginTop: 8,
        color: "#fff"
    },

    price: {
        fontWeight: "bold",
        fontSize: 18,
        color: "green",
    },
    button: {
        backgroundColor: "#2a6dcf",
        borderRadius: 4,
        paddingVertical: 10,
        paddingHorizontal: 12,
    },
    buttonText: {
        color: "black",
        fontWeight: "bold",
    },
});
