import { View, Text, FlatList, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationIndependentTree } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

type CartItem = {
  id: string;
  name: string;
  price: string;
  note: string;
};

const Stack = createStackNavigator();

//Cart
function CartScreen({ navigation }: any) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  useEffect(() => {
    loadCart();
  }, []);

  async function loadCart() {
    const raw = await AsyncStorage.getItem('cartItems');
    if (raw) setCartItems(JSON.parse(raw));
  }

  async function removeItem(id: string) {
    const updated = cartItems.filter(item => item.id !== id);
    setCartItems(updated);
    await AsyncStorage.setItem('cartItems', JSON.stringify(updated));
  }

  const total = cartItems.reduce((sum, item) => {
    const num = parseFloat(item.price.replace('₱', ''));
    return sum + (isNaN(num) ? 0 : num);
  }, 0);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>------⦿------</Text>
      <Text style={styles.title}>CART</Text>
      <Text style={styles.subtitle}>{cartItems.length} item{cartItems.length !== 1 ? 's' : ''} in cart</Text>

      {cartItems.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>no items yet — go add something from the menu</Text>
        </View>
      ) : (
        <FlatList
          data={cartItems}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ gap: 12, paddingBottom: 20 }}
          renderItem={({ item }) => (
            <View style={styles.cartCard}>
              <View style={styles.cartCardHeader}>
                <Text style={styles.cartItemName}>{item.name}</Text>
                <Text style={styles.cartItemPrice}>{item.price}</Text>
              </View>
              {item.note ? (
                <Text style={styles.cartItemNote}>note: {item.note}</Text>
              ) : null}
              <TouchableOpacity style={styles.removeButton} onPress={() => removeItem(item.id)}>
  <Text style={styles.removeButtonText}>remove</Text>
</TouchableOpacity>
            </View>
          )}
        />
      )}

      {cartItems.length > 0 && (
        <TouchableOpacity
          style={styles.summaryButton}
          onPress={() => navigation.navigate('OrderSummary', { cartItems, total })}
        >
          <Text style={styles.summaryButtonText}>view order summary →</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

//Order Summary
function OrderSummaryScreen({ route, navigation }: any) {
  const { cartItems, total } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>[ screen ]</Text>
      <Text style={styles.title}>ORDER SUMMARY</Text>

      {cartItems.map((item: CartItem) => (
        <View key={item.id} style={styles.summaryItem}>
          <Text style={styles.summaryItemName}>{item.name}</Text>
          <Text style={styles.summaryItemPrice}>{item.price}</Text>
          {item.note ? <Text style={styles.summaryItemNote}>note: {item.note}</Text> : null}
        </View>
      ))}

      <View style={styles.totalBox}>
        <Text style={styles.totalLabel}>total</Text>
        <Text style={styles.totalValue}>₱{total.toFixed(2)}</Text>
      </View>

      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Text style={styles.backBtnText}>← back to cart</Text>
      </TouchableOpacity>
    </View>
  );
}

//App
export default function App() {
  return (
    <NavigationIndependentTree>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#ffedd4', borderBottomWidth: 0, elevation: 0, shadowOpacity: 0 },
          headerTintColor: '#272945d4',
          headerTitleStyle: { fontWeight: '400', letterSpacing: 2, fontSize: 13 },
        }}
      >
        <Stack.Screen
          name="Cart"
          component={CartScreen}
          options={{
            headerTitle: () => (
              <Image
                source={require('../../assets/images/LogoSun.png')}
                style={{ width: 120, height: 40, resizeMode: 'contain' }}
              />
            ),
          }}
        />
        <Stack.Screen
          name="OrderSummary"
          component={OrderSummaryScreen}
          options={{ title: 'SUMMARY', headerLeft: () => null }}
        />
      </Stack.Navigator>
    </NavigationIndependentTree>
  );
}

//Styles
const styles = StyleSheet.create({
  removeButton: {
  borderWidth: 1,
  borderColor: '#ff8e00',
  borderRadius: 10,
  paddingVertical: 8,
  alignItems: 'center',
  marginTop: 8,
},
removeButtonText: {
  color: '#ff8e00',
  fontSize: 12,
  letterSpacing: 1,
  textTransform: 'lowercase',
},
  container: { flex: 1, padding: 24, backgroundColor: '#ffedd4' },
  label: { fontSize: 11, color: '#d6c9bb', letterSpacing: 1, marginBottom: 6, textTransform: 'lowercase' },
  title: { fontSize: 28, fontWeight: '500', letterSpacing: 4, color: '#272945d4', marginBottom: 4 },
  subtitle: { fontSize: 12, color: '#666', marginBottom: 28, letterSpacing: 0.3 },
  emptyBox: { borderWidth: 1, borderStyle: 'dashed', borderColor: '#ccc', padding: 20, borderRadius: 8 },
  emptyText: { fontSize: 13, color: '#999', textAlign: 'center' },
  cartCard: { borderWidth: 1, borderColor: '#272945c9', borderRadius: 15, padding: 16, backgroundColor: '#ffedd4' },
  cartCardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  cartItemName: { fontSize: 16, fontWeight: '500', color: '#272945' },
  cartItemPrice: { fontSize: 14, color: '#ff8e00' },
  cartItemNote: { fontSize: 12, color: '#666', marginBottom: 8, fontStyle: 'italic' },
  removeText: { fontSize: 12, color: '#ff8e00', textDecorationLine: 'underline' },
  summaryButton: { borderWidth: 1, borderColor: '#ff8e00', borderRadius: 15, backgroundColor: '#ff8e00', paddingVertical: 14, alignItems: 'center', marginTop: 16 },
  summaryButtonText: { color: '#fff', fontSize: 13, letterSpacing: 1, textTransform: 'lowercase' },
  summaryItem: { borderWidth: 1, borderColor: '#e0e0e0', borderRadius: 8, padding: 16, marginBottom: 10 },
  summaryItemName: { fontSize: 15, fontWeight: '500', color: '#272945' },
  summaryItemPrice: { fontSize: 13, color: '#ff8e00', marginTop: 2 },
  summaryItemNote: { fontSize: 12, color: '#666', fontStyle: 'italic', marginTop: 4 },
  totalBox: { borderWidth: 1, borderColor: '#272945', borderRadius: 8, padding: 16, marginTop: 8, marginBottom: 24 },
  totalLabel: { fontSize: 10, color: '#999', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 },
  totalValue: { fontSize: 22, fontWeight: '500', color: '#272945' },
  backBtn: { borderWidth: 1, borderColor: '#ff8e00', borderRadius: 15, paddingVertical: 14, alignItems: 'center' },
  backBtnText: { color: '#272945', fontSize: 13, letterSpacing: 1, textTransform: 'lowercase' },
});