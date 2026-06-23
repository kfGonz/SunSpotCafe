import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, Image, TextInput } from 'react-native';
import { useState, useEffect } from 'react';
import { NavigationIndependentTree } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { API_BASE } from '../../constants/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

type MenuItem = {
  id: string;
  category: string;
  name: string;
  price: string;
  desc: string;
};

type CartItem = {
  id: string;
  name: string;
  price: string;
  note: string;
};

const Stack = createStackNavigator();

//Home
function HomeScreen({ navigation }: any) {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadMenu();
  }, []);

  async function loadMenu() {
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      const response = await fetch(`${API_BASE}/api/matcha`);
      if (!response.ok) throw new Error('Request failed');
      const data = await response.json();
      const mapped = data.map((item: any) => ({
        id: String(item.id),
        category: item.category,
        name: item.name,
        price: '₱' + item.price,
        desc: item.description,
      }));
      setMenuItems(mapped);
    } catch {
      setError('Could not load menu. Run "npm run server" first, then refresh.');
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#ff8e00" />
        <Text style={styles.metaText}>loading menu...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <View style={styles.errorBox}>
          <Text style={styles.errorLabel}>[ error ]</Text>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerBlock}>
        <Text style={styles.label}>-------⦿-------</Text>
        <Text style={styles.heading}>MENU</Text>
        <Text style={styles.subheading}>{menuItems.length} items loaded</Text>
      </View>
      <View style={{ alignItems: 'center', paddingVertical: 10 }}>
        <Text style={styles.mainDesc}>Choose your drink</Text>
      </View>
      <FlatList
        data={menuItems}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.item}
            activeOpacity={0.6}
            onPress={() => navigation.navigate('Detail', { coffee: item })}
          >
            <Text style={styles.itemLabel}>{item.category}</Text>
            <Text style={styles.itemName}>{item.name}</Text>
            <View style={styles.itemFooter}>
              <Text style={styles.itemPrice}>{item.price}</Text>
              <Text style={styles.itemAction}>view →</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

//Detail
function DetailScreen({ route, navigation }: any) {
  const { coffee } = route.params;
  const [note, setNote] = useState('');
  const [added, setAdded] = useState(false);
  const [isFav, setIsFav] = useState(false);

  useEffect(() => {
    checkFav();
  }, []);

  async function checkFav() {
    const raw = await AsyncStorage.getItem('coffeeFavorites');
    if (raw) {
      const favs: MenuItem[] = JSON.parse(raw);
      setIsFav(favs.some(f => f.id === coffee.id));
    }
  }

  async function toggleFav() {
    const raw = await AsyncStorage.getItem('coffeeFavorites');
    const favs: MenuItem[] = raw ? JSON.parse(raw) : [];
    if (isFav) {
      const updated = favs.filter(f => f.id !== coffee.id);
      await AsyncStorage.setItem('coffeeFavorites', JSON.stringify(updated));
      setIsFav(false);
    } else {
      const updated = [...favs, coffee];
      await AsyncStorage.setItem('coffeeFavorites', JSON.stringify(updated));
      setIsFav(true);
    }
  }

  async function addToCart() {
    const raw = await AsyncStorage.getItem('cartItems');
    const current: CartItem[] = raw ? JSON.parse(raw) : [];
    const newItem: CartItem = {
      id: coffee.id + '_' + Date.now(),
      name: coffee.name,
      price: coffee.price,
      note: note,
    };
    const updated = [...current, newItem];
    await AsyncStorage.setItem('cartItems', JSON.stringify(updated));
    setAdded(true);
    setNote('');
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <View style={styles.detailContainer}>
      <Text style={styles.label}>[ detail ]</Text>
      <Text style={styles.detailCategory}>{coffee.category}</Text>
      <Text style={styles.detailName}>{coffee.name}</Text>

      <View style={styles.priceBox}>
        <Text style={styles.priceLabel}>price</Text>
        <Text style={styles.detailPrice}>{coffee.price}</Text>
      </View>

      <View style={styles.descBox}>
        <Text style={styles.descLabel}>description</Text>
        <Text style={styles.detailDesc}>{coffee.desc}</Text>
      </View>

      <View style={styles.noteBox}>
        <Text style={styles.noteLabel}>add a note</Text>
        <TextInput
          style={styles.noteInput}
          value={note}
          onChangeText={setNote}
          placeholder="e.g. extra sugar, no ice..."
          placeholderTextColor="#bbb"
        />
      </View>

      <TouchableOpacity
        style={[styles.favButton, isFav ? styles.favButtonActive : null]}
        activeOpacity={0.7}
        onPress={toggleFav}
      >
        <Text style={styles.favButtonText}>{isFav ? '♥ remove from favorites' : '♡ add to favorites'}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.cartButton, added ? styles.cartButtonDone : null]}
        activeOpacity={0.7}
        onPress={addToCart}
      >
        <Text style={styles.cartButtonText}>
          {added ? '✓ added to cart' : '+ add to cart'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.backButton}
        activeOpacity={0.7}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backButtonText}>← back to menu</Text>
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
          headerStyle: {
            backgroundColor: '#ffedd4',
            borderBottomWidth: 0,
            elevation: 0,
            shadowOpacity: 0,
          },
          headerTintColor: '#ff8e00',
          headerTitleStyle: { fontWeight: '400', letterSpacing: 2, fontSize: 13 },
        }}
      >
        <Stack.Screen
          name="Menu"
          component={HomeScreen}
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
          name="Detail"
          component={DetailScreen}
          options={{ title: 'DETAIL', headerLeft: () => null }}
        />
      </Stack.Navigator>
    </NavigationIndependentTree>
  );
}

//Styles
const styles = StyleSheet.create({
  mainDesc: { fontSize: 12, color: '#ff8e00', letterSpacing: 0.5 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#ffedd4', padding: 24 },
  metaText: { marginTop: 12, fontSize: 12, color: '#666', letterSpacing: 1, textTransform: 'lowercase' },
  errorBox: { borderWidth: 1, borderColor: '#ff8e00', borderStyle: 'dashed', padding: 20, width: '100%' },
  errorLabel: { fontSize: 11, color: '#666', letterSpacing: 1, marginBottom: 8, textTransform: 'lowercase' },
  errorText: { fontSize: 14, color: '#000', lineHeight: 20 },
  container: { flex: 1, backgroundColor: '#ffedd4' },
  headerBlock: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#ffedd4' },
  label: { fontSize: 11, color: '#ff8e00', letterSpacing: 1, marginBottom: 6, textTransform: 'lowercase' },
  heading: { fontSize: 28, fontWeight: '500', color: '#272945d4', letterSpacing: 4 },
  subheading: { fontSize: 12, color: '#272945d4', marginTop: 4, letterSpacing: 0.5 },
  list: { padding: 20, gap: 12 },
  item: { borderWidth: 1, borderColor: '#272945c9', borderRadius: 15, padding: 16, backgroundColor: '#ffedd4' },
  itemLabel: { fontSize: 10, color: '#272945', letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 6 },
  itemName: { fontSize: 16, fontWeight: '500', color: '#272945', marginBottom: 12 },
  itemFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 0.5, borderTopColor: '#272727', paddingTop: 10 },
  itemPrice: { fontSize: 14, color: '#272945' },
  itemAction: { fontSize: 12, color: '#ff8e00', letterSpacing: 0.5 },
  detailContainer: { flex: 1, padding: 24, backgroundColor: '#ffedd4' },
  detailCategory: { fontSize: 11, color: '#272945', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 8 },
  detailName: { fontSize: 26, fontWeight: '300', color: '#272945', letterSpacing: 1, marginBottom: 24 },
  priceBox: { borderWidth: 0, padding: 16, marginBottom: 16 },
  priceLabel: { fontSize: 10, color: '#272945', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 },
  detailPrice: { fontSize: 20, color: '#272945d4', fontWeight: '300' },
  descBox: { borderWidth: 0, padding: 16, marginBottom: 16 },
  descLabel: { fontSize: 10, color: '#272945d4', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 },
  detailDesc: { fontSize: 14, color: '#272945', lineHeight: 22 },
  noteBox: { marginBottom: 16 },
  noteLabel: { fontSize: 10, color: '#272945', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 },
  noteInput: { borderWidth: 1, borderColor: '#27294566', borderRadius: 8, padding: 12, fontSize: 14, color: '#000', backgroundColor: '#ffedd4' },
  favButton: { borderWidth: 1, borderColor: '#ff8e00', borderRadius: 15, paddingVertical: 14, alignItems: 'center', marginBottom: 12 },
  favButtonActive: { backgroundColor: '#ff8e00' },
  favButtonText: { color: '#272945', fontSize: 13, letterSpacing: 1, textTransform: 'lowercase' },
  cartButton: { borderWidth: 1, borderColor: '#ff8e00', borderRadius: 15, paddingVertical: 14, alignItems: 'center', marginBottom: 12, backgroundColor: '#ff8e00' },
  cartButtonDone: { backgroundColor: '#272945' },
  cartButtonText: { color: '#fff', fontSize: 13, letterSpacing: 1, textTransform: 'lowercase' },
  backButton: { borderWidth: 1, borderColor: '#ff8e00', borderRadius: 15, paddingVertical: 14, alignItems: 'center' },
  backButtonText: { color: '#272945', fontSize: 13, letterSpacing: 1, textTransform: 'lowercase' },
});