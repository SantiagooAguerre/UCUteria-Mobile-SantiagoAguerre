import React, { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, TextInput, Alert, StyleSheet, Modal, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { FontAwesome } from "@expo/vector-icons";

export default function Cart() {
    const [cart, setCart] = useState<any[]>([]);
    const [cupon, setCupon] = useState("");
    const [descuento, setDescuento] = useState(0);
    const [checkoutVisible, setCheckoutVisible] = useState(false);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState("");
    const [payment, setPayment] = useState("efectivo");
    const [acceptTerms, setAcceptTerms] = useState(false);
    const router = useRouter();

    useEffect(() => {
        const load = async () => {
            const c = await AsyncStorage.getItem("cart");
            const cp = await AsyncStorage.getItem("cart_cupon");
            const d = await AsyncStorage.getItem("cart_descuento");
            if (c) setCart(JSON.parse(c));
            if (cp) setCupon(cp);
            if (d) setDescuento(Number(d) || 0);
        };
        load();
    }, []);

    useEffect(() => {
        AsyncStorage.setItem("cart", JSON.stringify(cart));
    }, [cart]);

    useEffect(() => {
        AsyncStorage.setItem("cart_cupon", cupon);
        AsyncStorage.setItem("cart_descuento", String(descuento));
    }, [cupon, descuento]);

    const subtotal = cart.reduce((s, it) => s + it.price * it.quantity, 0);
    const subtotalAfterCupon = subtotal - (subtotal * descuento) / 100;
    const iva = +(subtotalAfterCupon * 0.22).toFixed(2);
    const envio = subtotalAfterCupon >= 600 ? 0 : subtotalAfterCupon === 0 ? 0 : 120;
    const total = +(subtotalAfterCupon + iva + envio).toFixed(2);

    const aplicarCupon = () => {
        const code = (cupon || "").trim().toUpperCase();
        if (code === "DESC10") {
            setDescuento(10);
            AsyncStorage.setItem("cart_cupon", code);
            Alert.alert("✅ Cupón aplicado: 10% de descuento");
            return;
        }
        setDescuento(0);
        Alert.alert("❌ Cupón inválido");
    };

    const increaseQty = (id: string | number) => {
        setCart(prev => prev.map(it => it.id === id ? { ...it, quantity: it.quantity + 1 } : it));
    };
    const decreaseQty = (id: string | number) => {
        setCart(prev => prev.flatMap(it => {
            if (it.id !== id) return [it];
            const q = it.quantity - 1;
            if (q <= 0) return [];
            return [{ ...it, quantity: q }];
        }));
    };
    const removeItem = (id: string | number) => {
        setCart(prev => prev.filter(it => it.id !== id));
    };
    const vaciarCarrito = async () => {
        await AsyncStorage.removeItem("cart");
        await AsyncStorage.removeItem("cart_cupon");
        await AsyncStorage.removeItem("cart_descuento");
        setCart([]);
        setCupon("");
        setDescuento(0);
    };

    const openCheckout = () => {
        if (cart.length === 0) {
            Alert.alert("Carrito vacío", "Agrega productos antes de continuar al checkout.");
            return;
        }
        setCheckoutVisible(true);
    };

    const validarYEnviar = async () => {
        if (!name.trim() || !email.trim() || !phone.trim() || !address.trim()) {
            Alert.alert("Error", "Todos los campos son obligatorios.");
            return;
        }
        const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRe.test(email.trim())) {
            Alert.alert("Error", "Ingresa un email válido.");
            return;
        }
        const phoneRe = /^[0-9]+$/;
        if (!phoneRe.test(phone.trim())) {
            Alert.alert("Error", "El teléfono debe ser numérico.");
            return;
        }
        if (!acceptTerms) {
            Alert.alert("Error", "Debes aceptar los términos y condiciones.");
            return;
        }
        await vaciarCarrito();
        setCheckoutVisible(false);
        Alert.alert("¡Pedido confirmado!", `Gracias ${name}. Total pagado: $${total}`);
        router.replace("/");
    };

    return (
        <View style={styles.container}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                <Text style={styles.backText}>← Volver</Text>
            </TouchableOpacity>
            <Text style={styles.title}>
                <FontAwesome name="shopping-cart" size={30} color="#fff" style={styles.icon} />Tu Carrito
            </Text>
            <FlatList data={cart} keyExtractor={(item) => String(item.id)} renderItem={({ item }) => (
                <View style={styles.item}>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.name}>{item.name}</Text>
                        <Text style={styles.cat}>{item.category || ""}</Text>
                    </View>
                    <View style={styles.controls}>
                        <TouchableOpacity style={styles.qtyBtn} onPress={() => decreaseQty(item.id)}>
                            <Text style={styles.qtyBtnText}>-</Text>
                        </TouchableOpacity>
                        <Text style={styles.qty}> {item.quantity} </Text>
                        <TouchableOpacity style={styles.qtyBtn} onPress={() => increaseQty(item.id)}>
                            <Text style={styles.qtyBtnText}>+</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={{ alignItems: "flex-end" }}>
                        <Text style={styles.price}>${(item.price * item.quantity).toFixed(2)}</Text>
                        <TouchableOpacity onPress={() => removeItem(item.id)}>
                            <Text style={styles.remove}>Eliminar</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}
                ListEmptyComponent={
                    <Text style={styles.empty}>Tu carrito está vacío</Text>
                }
            />
            <TextInput style={styles.input} placeholder="Ingrese cupón" placeholderTextColor="#ccc" value={cupon} onChangeText={setCupon} />
            <TouchableOpacity style={styles.button} onPress={aplicarCupon}>
                <Text style={styles.buttonText}>Aplicar cupón</Text>
            </TouchableOpacity>
            <View style={styles.summaryRow}>
                <Text style={styles.summaryText}>Subtotal:</Text>
                <Text style={styles.summaryText}>${subtotal.toFixed(2)}</Text>
            </View>

            {descuento > 0 &&
                <View style={styles.summaryRow}>
                    <Text style={styles.summaryText}>Descuento:</Text>
                    <Text style={styles.summaryText}>{descuento}%</Text>
                </View>}
            <View style={styles.summaryRow}>
                <Text style={styles.summaryText}>Subtotal después de cupón:</Text>
                <Text style={styles.summaryText}>${subtotalAfterCupon.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
                <Text style={styles.summaryText}>IVA 22%:</Text>
                <Text style={styles.summaryText}>${iva.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
                <Text style={styles.summaryText}>Envío:</Text>
                <Text style={styles.summaryText}>${envio.toFixed(2)}</Text>
            </View>
            <Text style={styles.total}>Total: ${total.toFixed(2)}</Text>
            <View style={{ flexDirection: "row", gap: 8 }}>
                <TouchableOpacity style={[styles.button, { flex: 1 }]} onPress={openCheckout}>
                    <Text style={styles.buttonText}>Checkout</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.button, { flex: 1, backgroundColor: "#a33" }]} onPress={vaciarCarrito}>
                    <Text style={styles.buttonText}>Vaciar carrito</Text>
                </TouchableOpacity>
            </View>

            <Modal visible={checkoutVisible} animationType="slide" onRequestClose={() => setCheckoutVisible(false)}>
                <ScrollView contentContainerStyle={[styles.modalContent, { paddingBottom: 50, backgroundColor: "#3d342cff" }]} keyboardShouldPersistTaps="handled">
                    <Text style={styles.modalTitle}>Formulario de checkout</Text>
                    <TextInput style={styles.input} placeholder="Nombre" placeholderTextColor="#999" value={name} onChangeText={setName} />
                    <TextInput style={styles.input} placeholder="Email" placeholderTextColor="#999" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
                    <TextInput style={styles.input} placeholder="Teléfono" placeholderTextColor="#999" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
                    <TextInput style={[styles.input, { height: 80 }]} placeholder="Dirección" placeholderTextColor="#999" value={address} onChangeText={setAddress} multiline />
                    <Text style={{ color: "#fff", marginTop: 8 }}>Método de pago</Text>
                    <View style={{ flexDirection: "row", justifyContent: "center", alignContent: "center", marginVertical: 8 }}>

                        <TouchableOpacity style={payment === "efectivo" ? styles.radioActive : styles.radio} onPress={() => setPayment("efectivo")}>
                            <Text style={styles.radioText}>Efectivo</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={payment === "tarjeta" ? styles.radioActive : styles.radio} onPress={() => setPayment("tarjeta")}>
                            <Text style={styles.radioText}>Tarjeta</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={payment === "mercado" ? styles.radioActive : styles.radio} onPress={() => setPayment("mercado")}>
                            <Text style={styles.radioText}>Mercado Pago</Text>
                        </TouchableOpacity>
                    </View>
                    <TouchableOpacity style={styles.termsRow} onPress={() => setAcceptTerms(!acceptTerms)}>
                        <Text style={{ color: "#fff" }}>{acceptTerms ? "☑" : "☐"} Acepto términos y condiciones</Text>
                    </TouchableOpacity>
                    <View style={{ flexDirection: "row", gap: 8, marginTop: 12 }}>
                        <TouchableOpacity style={[styles.button, { flex: 1 }]} onPress={validarYEnviar}>
                            <Text style={styles.buttonText}>Confirmar pedido</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.button, { flex: 1, backgroundColor: "#72655a" }]} onPress={() => setCheckoutVisible(false)}><Text style={styles.buttonText}>Cancelar</Text></TouchableOpacity>
                    </View>
                </ScrollView>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    icon: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 10,
        paddingHorizontal: 15,
    },
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: "#4d4239"
    },
    title: {
        color: "#fff",
        fontSize: 24,
        fontWeight: "bold",
        textAlign: "center",
        marginBottom: 12
    },
    item: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginVertical: 8
    },
    name: {
        color: "#fff",
        fontSize: 16
    },
    cat: {
        color: "#ccc",
        fontSize: 12
    },
    controls: {
        flexDirection: "row",
        alignItems: "center"
    },
    qtyBtn: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        backgroundColor: "#72655a",
        borderRadius: 6
    },
    qtyBtnText: {
        color: "#fff",
        fontWeight: "bold"
    },
    qty: {
        color: "#fff",
        marginHorizontal: 6
    },
    price: {
        color: "lightgreen",
        fontWeight: "600"
    },
    remove: {
        color: "#ffaaaa",
        marginTop: 6
    },
    input: {
        borderColor: "#ccc",
        borderWidth: 1,
        padding: 8,
        borderRadius: 8,
        marginTop: 10,
        color: "#fff"
    },
    button: {
        backgroundColor: "#72655a",
        padding: 10,
        borderRadius: 8,
        alignItems: "center",
        marginVertical: 8
    },
    buttonText: {
        color: "#fff",
        fontWeight: "bold"
    },
    summaryRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 6
    },
    summaryText: {
        color: "#fff"
    },
    total: {
        color: "#00ff88",
        fontWeight: "bold",
        textAlign: "right",
        marginTop: 10,
        fontSize: 18
    },
    empty: {
        color: "#ccc",
        textAlign: "center",
        marginTop: 30,
        fontSize: 16
    },
    backButton: {
        alignSelf: "flex-start",
        marginBottom: 10,
        paddingVertical: 6,
        paddingHorizontal: 10,
        backgroundColor: "#72655a",
        borderRadius: 8
    },
    backText: {
        color: "#fff",
        fontWeight: "bold",
        fontSize: 16
    },
    modalContent: {
        flex: 1,
        padding: 20,
        backgroundColor: "#000000ff",
        minHeight: 600
    },
    modalTitle: {
        fontSize: 20,
        color: "#fff",
        fontWeight: "700",
        textAlign: "center",
        marginBottom: 12
    },
    radio: {
        padding: 8,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: "#ccc",
        marginRight: 8
    },
    radioActive: {
        padding: 8,
        borderRadius: 6,
        backgroundColor: "#72655a",
        marginRight: 8
    },
    radioText: {
        color: "#fff"
    },
    termsRow: {
        marginTop: 8
    }
});
