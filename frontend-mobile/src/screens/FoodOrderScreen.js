import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Animated, Platform, UIManager } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '../theme/colors';
import Header from '../components/Header';
import AnimatedButton from '../components/AnimatedButton';
import { createFoodOrder, FOOD_MENU } from '../services/api';
import { emitBooking } from '../socketService';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function FoodOrderScreen({ route }) {
  const { userName, userTier } = route.params || { userName: 'User', userTier: 'Regular' };
  const [cart, setCart] = useState({});
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);
  const successAnim = useRef(new Animated.Value(0)).current;

  // Cart Logic
  const addToCart = (item) => setCart(prev => ({ ...prev, [item.name]: (prev[item.name] || 0) + 1 }));
  const removeFromCart = (item) => setCart(prev => {
    const newCart = { ...prev };
    if (newCart[item.name] > 1) newCart[item.name] -= 1;
    else delete newCart[item.name];
    return newCart;
  });

  const cartItems = Object.entries(cart);
  const totalItems = cartItems.reduce((sum, [_, qty]) => sum + qty, 0);
  const totalPrice = cartItems.reduce((sum, [name, qty]) => {
    const item = FOOD_MENU.find(m => m.name === name);
    return sum + (item ? item.price * qty : 0);
  }, 0);
  const totalPrepTime = cartItems.reduce((sum, [name, qty]) => {
    const item = FOOD_MENU.find(m => m.name === name);
    return sum + (item ? item.preparationTime * qty : 0);
  }, 0);

  const handleOrder = async () => {
    if (totalItems === 0) return;

    const itemsStr = cartItems.map(([name, qty]) => `${qty}x ${name}`).join(', ');
    
    const orderData = {
      orderId: 'F' + Math.floor(Math.random() * 900),
      userName,
      items: itemsStr,
      totalPrice,
      status: 'Pending'
    };

    await createFoodOrder(orderData);
    emitBooking({ type: 'NEW_FOOD_ORDER', data: orderData });

    setLastOrder(orderData);
    setOrderPlaced(true);
    setCart({});

    Animated.sequence([
      Animated.spring(successAnim, { toValue: 1, friction: 4, tension: 100, useNativeDriver: true }),
      Animated.delay(2000),
      Animated.timing(successAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start(() => setOrderPlaced(false));
  };

  return (
    <View style={styles.container}>
      <Header
        title="🍿 Snack Bar"
        subtitle="Order food — SJF scheduling by prep time"
        userName={userName}
        userTier={userTier}
      />

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Menu Grid */}
        <View style={styles.menuGrid}>
          {FOOD_MENU.map((item, index) => (
            <FoodCard
              key={item.name}
              item={item}
              quantity={cart[item.name] || 0}
              onAdd={() => addToCart(item)}
              onRemove={() => removeFromCart(item)}
              index={index}
            />
          ))}
        </View>

        {/* Cart Summary */}
        {totalItems > 0 && (
          <View style={styles.cartSection}>
            <LinearGradient colors={Colors.gradientCard} style={styles.cartCard}>
              <Text style={styles.cartTitle}>🛒 Your Order</Text>
              {cartItems.map(([name, qty]) => {
                const menuItem = FOOD_MENU.find((m) => m.name === name);
                return (
                  <View key={name} style={styles.cartRow}>
                    <Text style={styles.cartItemName}>{menuItem?.emoji} {name} × {qty}</Text>
                    <Text style={styles.cartItemPrice}>Rs. {menuItem ? menuItem.price * qty : 0}</Text>
                  </View>
                );
              })}
              <View style={styles.cartDivider} />
              <View style={styles.cartRow}>
                <Text style={styles.cartTotalLabel}>Total</Text>
                <Text style={styles.cartTotalValue}>Rs. {totalPrice}</Text>
              </View>
              <AnimatedButton
                title="Place Order"
                onPress={handleOrder}
                icon="✅"
                style={styles.orderButton}
                gradient={Colors.gradientPrimary}
              />
            </LinearGradient>
          </View>
        )}

        {/* Success Banner */}
        {orderPlaced && (
          <Animated.View style={[styles.successBanner, { opacity: successAnim, transform: [{ scale: successAnim }] }]}>
            <LinearGradient colors={['#065f46', '#064e3b']} style={styles.successGrad}>
              <Text style={styles.successEmoji}>✅</Text>
              <Text style={styles.successText}>Order placed!</Text>
            </LinearGradient>
          </Animated.View>
        )}
        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
}

function FoodCard({ item, quantity, onAdd, onRemove, index }) {
  return (
    <View style={[styles.foodCard, quantity > 0 && styles.foodCardActive]}>
      <Text style={styles.foodEmoji}>{item.emoji}</Text>
      <Text style={styles.foodName}>{item.name}</Text>
      <View style={styles.qtyRow}>
        {quantity > 0 && <Pressable onPress={onRemove} style={styles.qtyBtn}><Text style={styles.qtyBtnText}>−</Text></Pressable>}
        {quantity > 0 && <Text style={styles.qtyText}>{quantity}</Text>}
        <Pressable onPress={onAdd} style={[styles.qtyBtn, styles.qtyBtnAdd]}><Text style={styles.qtyBtnText}>+</Text></Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.bg },
    menuGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 14, paddingTop: 8 },
    foodCard: { backgroundColor: Colors.bgCard, borderRadius: 16, padding: 14, margin: 6, width: '46%', alignItems: 'center' },
    foodCardActive: { borderColor: Colors.secondary, backgroundColor: 'rgba(124, 58, 237, 0.06)' },
    foodEmoji: { fontSize: 36 },
    foodName: { color: Colors.text, fontSize: 14, fontWeight: '700' },
    qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
    qtyBtn: { width: 30, height: 30, borderRadius: 15, backgroundColor: Colors.bgElevated, justifyContent: 'center', alignItems: 'center' },
    qtyBtnText: { color: Colors.text, fontSize: 18, fontWeight: '700' },
    qtyText: { color: Colors.text, fontSize: 16, fontWeight: '800' },
    cartSection: { paddingHorizontal: 20, marginTop: 8 },
    cartCard: { borderRadius: 16, padding: 20 },
    cartTitle: { color: Colors.text, fontSize: 18, fontWeight: '800' },
    cartRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    orderButton: { marginTop: 16 },
    successBanner: { marginHorizontal: 20, marginTop: 16 },
    successGrad: { borderRadius: 14, padding: 20, alignItems: 'center' },
    successEmoji: { fontSize: 32 },
    successText: { color: Colors.success, fontSize: 15, fontWeight: '700' },
    bottomPadding: { height: 120 }
});