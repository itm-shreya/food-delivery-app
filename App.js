import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Modal,
  StyleSheet,
  StatusBar,
  Alert,
  Platform,
} from "react-native";

const CATEGORIES = ["All", "Pizza", "Burgers", "Indian", "Chinese", "Desserts", "Healthy"];

const LOCATIONS = [
  "Civil Lines, Raipur",
  "Shankar Nagar, Raipur",
  "Telibandha, Raipur",
  "Pandri, Raipur",
];

const RESTAURANTS = [
  {
    id: "r1",
    name: "OvenCraft Artisan Pizza",
    cuisine: "Pizza, Italian, Garlic Bread",
    category: "Pizza",
    rating: 4.6,
    eta: 25,
    offer: "20% OFF up to ₹120",
    emoji: "🍕",
    bg: "#fff0e6",
    menu: [
      { id: "m101", name: "Margherita Classica", price: 249, veg: true, desc: "San Marzano tomato sauce, fresh mozzarella, sweet basil." },
      { id: "m102", name: "Fiery Peri-Peri Chicken Pizza", price: 369, veg: false, desc: "Chargrilled peri-peri chicken, bell peppers, red onions, mozzarella." },
      { id: "m103", name: "Truffle Mushroom & Corn", price: 329, veg: true, desc: "Roasted mushrooms, golden corn, herb oil, stretchy cheese." },
    ],
  },
  {
    id: "r2",
    name: "StackHouse Burgers & Shakes",
    cuisine: "Burgers, Fries, Thick Shakes",
    category: "Burgers",
    rating: 4.5,
    eta: 20,
    offer: "Free Fries on ₹399+",
    emoji: "🍔",
    bg: "#fef6e4",
    menu: [
      { id: "m201", name: "Smoky Double Smash Burger", price: 279, veg: false, desc: "Double juicy patties, melted cheddar, caramelized onions, smoky mayo." },
      { id: "m202", name: "Crispy Paneer Crunch Burger", price: 199, veg: true, desc: "Golden fried cottage cheese patty, crisp lettuce, chipotle slaw." },
      { id: "m203", name: "Belgian Chocolate Thick Shake", price: 159, veg: true, desc: "Rich dark cocoa blended with vanilla bean ice cream." },
    ],
  },
  {
    id: "r3",
    name: "Royal Zaika Kitchen",
    cuisine: "North Indian, Biryani, Kebabs",
    category: "Indian",
    rating: 4.7,
    eta: 32,
    offer: "Flat ₹100 OFF above ₹499",
    emoji: "🍛",
    bg: "#fff4ed",
    menu: [
      { id: "m301", name: "Hyderabadi Dum Biryani", price: 349, veg: false, desc: "Long-grain basmati rice slow-cooked with aromatic spices and raita." },
      { id: "m302", name: "Paneer Butter Masala + 2 Butter Naan", price: 299, veg: true, desc: "Velvety tomato-cashew gravy paired with soft tandoori naans." },
      { id: "m303", name: "Dal Tadka & Jeera Rice Bowl", price: 219, veg: true, desc: "Tempered yellow lentils served over fragrant cumin rice." },
    ],
  },
  {
    id: "r4",
    name: "Wok & Chopsticks",
    cuisine: "Chinese, Dim Sums, Noodles",
    category: "Chinese",
    rating: 4.3,
    eta: 28,
    offer: "15% OFF on Combos",
    emoji: "🍜",
    bg: "#eef6ff",
    menu: [
      { id: "m401", name: "Chilli Garlic Hakka Noodles", price: 229, veg: true, desc: "Wok-tossed noodles with crisp veggies, roasted garlic, and soy." },
      { id: "m402", name: "Schezwan Chicken Momos (6 pcs)", price: 189, veg: false, desc: "Steamed dumplings tossed in spicy house Schezwan glaze." },
    ],
  },
  {
    id: "r5",
    name: "GreenBowl Harvest",
    cuisine: "Healthy, Salads, Protein Bowls",
    category: "Healthy",
    rating: 4.8,
    eta: 22,
    offer: "Healthy Pick • Fast Prep",
    emoji: "🥗",
    bg: "#ecfdf3",
    menu: [
      { id: "m501", name: "Mediterranean Quinoa & Avocado Bowl", price: 289, veg: true, desc: "Fluffy quinoa, chickpeas, cucumber, cherry tomatoes, lemon vinaigrette." },
      { id: "m502", name: "Herb Grilled Chicken Power Bowl", price: 339, veg: false, desc: "Lean grilled chicken breast, brown rice, broccoli, hummus." },
    ],
  },
  {
    id: "r6",
    name: "Sugar & Crumb Patisserie",
    cuisine: "Desserts, Brownies, Cheesecakes",
    category: "Desserts",
    rating: 4.9,
    eta: 18,
    offer: "Sweet Treat Special",
    emoji: "🍰",
    bg: "#fdf2f8",
    menu: [
      { id: "m601", name: "Walnut Fudge Brownie", price: 139, veg: true, desc: "Dense, fudgy dark chocolate brownie loaded with roasted walnuts." },
      { id: "m602", name: "Classic Baked Cheesecake Slice", price: 219, veg: true, desc: "Creamy vanilla cheesecake on a crisp buttery biscuit crust." },
    ],
  },
];

const ORDER_STAGES = [
  { title: "Order Confirmed", desc: "Restaurant has received your order." },
  { title: "Preparing Your Food", desc: "Chefs are cooking your items fresh." },
  { title: "Out for Delivery", desc: "Rider picked up your package and is on the way." },
  { title: "Delivered", desc: "Enjoy your meal!" },
];

export default function App() {
  const [selectedLocation, setSelectedLocation] = useState(LOCATIONS[0]);
  const [locationModalOpen, setLocationModalOpen] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("popular"); // 'popular' | 'rating' | 'eta'

  const [activeRestaurant, setActiveRestaurant] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [trackerOpen, setTrackerOpen] = useState(false);

  const [cart, setCart] = useState([]);
  const [promoInput, setPromoInput] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);

  const [activeOrder, setActiveOrder] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const filteredRestaurants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = RESTAURANTS.filter((r) => {
      const matchesCat = selectedCategory === "All" || r.category === selectedCategory;
      const matchesQuery =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.cuisine.toLowerCase().includes(q) ||
        r.menu.some((m) => m.name.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });

    if (sortBy === "rating") {
      list = [...list].sort((a, b) => b.rating - a.rating);
    } else if (sortBy === "eta") {
      list = [...list].sort((a, b) => a.eta - b.eta);
    }
    return list;
  }, [selectedCategory, searchQuery, sortBy]);

  const totalCartItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart]
  );

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cart]
  );
  const discount = promoApplied ? Math.round(subtotal * 0.2) : 0;
  const deliveryFee = subtotal >= 399 || subtotal === 0 ? 0 : 35;
  const taxes = Math.round((subtotal - discount) * 0.05);
  const grandTotal = subtotal - discount + deliveryFee + taxes;

  const addItemToCart = (restaurant, item) => {
    if (cart.length > 0 && cart[0].restaurantId !== restaurant.id) {
      Alert.alert(
        "Replace Cart Items?",
        `Your cart has items from ${cart[0].restaurantName}. Clear cart and add from ${restaurant.name}?`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Replace",
            style: "destructive",
            onPress: () => {
              setPromoApplied(false);
              setPromoInput("");
              setCart([
                {
                  itemId: item.id,
                  name: item.name,
                  price: item.price,
                  veg: item.veg,
                  qty: 1,
                  restaurantId: restaurant.id,
                  restaurantName: restaurant.name,
                },
              ]);
            },
          },
        ]
      );
      return;
    }

    setCart((prev) => {
      const existing = prev.find((c) => c.itemId === item.id);
      if (existing) {
        return prev.map((c) =>
          c.itemId === item.id ? { ...c, qty: c.qty + 1 } : c
        );
      }
      return [
        ...prev,
        {
          itemId: item.id,
          name: item.name,
          price: item.price,
          veg: item.veg,
          qty: 1,
          restaurantId: restaurant.id,
          restaurantName: restaurant.name,
        },
      ];
    });
  };

  const changeQty = (itemId, delta) => {
    setCart((prev) => {
      const updated = prev
        .map((c) => (c.itemId === itemId ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0);
      if (updated.length === 0) {
        setPromoApplied(false);
        setPromoInput("");
      }
      return updated;
    });
  };

  const handleApplyPromo = () => {
    if (promoInput.trim().toUpperCase() === "SAVE20") {
      setPromoApplied(true);
      Alert.alert("Promo Applied", "SAVE20 activated! You get 20% off your subtotal.");
    } else {
      setPromoApplied(false);
      Alert.alert("Invalid Code", "Try using code SAVE20.");
    }
  };

  const placeOrder = () => {
    if (!cart.length) return;
    if (timerRef.current) clearInterval(timerRef.current);

    const newOrder = {
      id: "QB" + Math.floor(100000 + Math.random() * 900000),
      restaurantName: cart[0].restaurantName,
      total: grandTotal,
      stageIndex: 0,
    };

    setActiveOrder(newOrder);
    setCart([]);
    setPromoApplied(false);
    setPromoInput("");
    setCartOpen(false);
    setTrackerOpen(true);

    timerRef.current = setInterval(() => {
      setActiveOrder((prev) => {
        if (!prev) return null;
        if (prev.stageIndex < ORDER_STAGES.length - 1) {
          return { ...prev, stageIndex: prev.stageIndex + 1 };
        }
        clearInterval(timerRef.current);
        return prev;
      });
    }, 4500);
  };

  const advanceOrderStage = () => {
    setActiveOrder((prev) => {
      if (!prev || prev.stageIndex >= ORDER_STAGES.length - 1) return prev;
      return { ...prev, stageIndex: prev.stageIndex + 1 };
    });
  };

  const resetFilters = () => {
    setSelectedCategory("All");
    setSearchQuery("");
    setSortBy("popular");
  };

  const cycleSort = () => {
    setSortBy((prev) =>
      prev === "popular" ? "rating" : prev === "rating" ? "eta" : "popular"
    );
  };

  const sortLabel =
    sortBy === "popular" ? "Recommended" : sortBy === "rating" ? "Top Rated" : "Fastest";

  const renderDietDot = (isVeg) => (
    <View style={[styles.dietBox, { borderColor: isVeg ? "#1b8a3e" : "#d92b2b" }]}>
      <View style={[styles.dietDot, { backgroundColor: isVeg ? "#1b8a3e" : "#d92b2b" }]} />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.locationBtn}
          onPress={() => setLocationModalOpen(true)}
        >
          <Text style={styles.brandText}>🍔 QuickBite</Text>
          <Text style={styles.locationText} numberOfLines={1}>
            📍 {selectedLocation} ▾
          </Text>
        </TouchableOpacity>

        <View style={styles.headerRight}>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => setTrackerOpen(true)}
          >
            <Text style={styles.iconBtnText}>🛵</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.cartBtn}
            onPress={() => setCartOpen(true)}
          >
            <Text style={styles.cartBtnText}>🛒 {totalCartItems}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search restaurants or dishes (e.g. Pizza, Biryani)..."
          placeholderTextColor="#888"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery("")} style={styles.clearSearch}>
            <Text style={{ color: "#666", fontWeight: "700" }}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Main Feed */}
      <FlatList
        data={filteredRestaurants}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            {/* Promo Banner */}
            <View style={styles.banner}>
              <View style={{ flex: 1 }}>
                <Text style={styles.bannerTitle}>Cravings delivered fast!</Text>
                <Text style={styles.bannerSub}>
                  Top kitchens delivering to {selectedLocation}
                </Text>
              </View>
              <View style={styles.promoBadge}>
                <Text style={styles.promoBadgeText}>SAVE20</Text>
              </View>
            </View>

            {/* Category Pills */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoriesWrap}
            >
              {CATEGORIES.map((cat) => {
                const active = cat === selectedCategory;
                return (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.catPill, active && styles.catPillActive]}
                    onPress={() => setSelectedCategory(cat)}
                  >
                    <Text style={[styles.catText, active && styles.catTextActive]}>
                      {cat}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Section Title & Sort */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                {selectedCategory === "All"
                  ? `Popular Restaurants (${filteredRestaurants.length})`
                  : `${selectedCategory} (${filteredRestaurants.length})`}
              </Text>
              <TouchableOpacity style={styles.sortBtn} onPress={cycleSort}>
                <Text style={styles.sortBtnText}>Sort: {sortLabel} ⇅</Text>
              </TouchableOpacity>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={{ fontSize: 38, marginBottom: 8 }}>🍽️</Text>
            <Text style={styles.emptyTitle}>No matching restaurants</Text>
            <Text style={styles.emptySub}>
              Try clearing your search or changing the category.
            </Text>
            <TouchableOpacity style={styles.primaryBtn} onPress={resetFilters}>
              <Text style={styles.primaryBtnText}>Reset Filters</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            activeOpacity={0.85}
            onPress={() => setActiveRestaurant(item)}
          >
            <View style={[styles.cardThumb, { backgroundColor: item.bg }]}>
              <Text style={{ fontSize: 56 }}>{item.emoji}</Text>
              <View style={styles.offerTag}>
                <Text style={styles.offerTagText}>{item.offer}</Text>
              </View>
            </View>
            <View style={styles.cardBody}>
              <View style={styles.cardTop}>
                <Text style={styles.cardTitle}>{item.name}</Text>
                <View style={styles.ratingBadge}>
                  <Text style={styles.ratingText}>★ {item.rating.toFixed(1)}</Text>
                </View>
              </View>
              <Text style={styles.cardCuisine}>{item.cuisine}</Text>
              <View style={styles.cardMeta}>
                <Text style={styles.metaText}>⏱ {item.eta} mins</Text>
                <Text style={[styles.metaText, { color: "#ff5200" }]}>
                  View Menu →
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />

      {/* Location Picker Modal */}
      <Modal
        visible={locationModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setLocationModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Delivery Location</Text>
              <TouchableOpacity onPress={() => setLocationModalOpen(false)}>
                <Text style={styles.closeText}>✕</Text>
              </TouchableOpacity>
            </View>
            {LOCATIONS.map((loc) => (
              <TouchableOpacity
                key={loc}
                style={[
                  styles.locOption,
                  loc === selectedLocation && styles.locOptionActive,
                ]}
                onPress={() => {
                  setSelectedLocation(loc);
                  setLocationModalOpen(false);
                }}
              >
                <Text
                  style={[
                    styles.locOptionText,
                    loc === selectedLocation && { color: "#ff5200", fontWeight: "700" },
                  ]}
                >
                  📍 {loc}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      {/* Restaurant Menu Modal */}
      <Modal
        visible={!!activeRestaurant}
        transparent
        animationType="slide"
        onRequestClose={() => setActiveRestaurant(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { maxHeight: "82%" }]}>
            {activeRestaurant && (
              <>
                <View style={styles.modalHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalTitle}>
                      {activeRestaurant.emoji} {activeRestaurant.name}
                    </Text>
                    <Text style={styles.modalSub}>
                      {activeRestaurant.cuisine} • ★ {activeRestaurant.rating} •{" "}
                      {activeRestaurant.eta} mins
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => setActiveRestaurant(null)}>
                    <Text style={styles.closeText}>✕</Text>
                  </TouchableOpacity>
                </View>

                <ScrollView>
                  {activeRestaurant.menu.map((menuItem) => {
                    const inCart = cart.find((c) => c.itemId === menuItem.id);
                    const qty = inCart ? inCart.qty : 0;
                    return (
                      <View key={menuItem.id} style={styles.menuRow}>
                        <View style={{ flex: 1, paddingRight: 12 }}>
                          <View style={{ flexDirection: "row", alignItems: "center" }}>
                            {renderDietDot(menuItem.veg)}
                            <Text style={styles.menuName}>{menuItem.name}</Text>
                          </View>
                          <Text style={styles.menuPrice}>₹{menuItem.price}</Text>
                          <Text style={styles.menuDesc}>{menuItem.desc}</Text>
                        </View>

                        {qty > 0 ? (
                          <View style={styles.stepper}>
                            <TouchableOpacity
                              style={styles.stepperBtn}
                              onPress={() => changeQty(menuItem.id, -1)}
                            >
                              <Text style={styles.stepperBtnText}>−</Text>
                            </TouchableOpacity>
                            <Text style={styles.stepperQty}>{qty}</Text>
                            <TouchableOpacity
                              style={styles.stepperBtn}
                              onPress={() => changeQty(menuItem.id, 1)}
                            >
                              <Text style={styles.stepperBtnText}>+</Text>
                            </TouchableOpacity>
                          </View>
                        ) : (
                          <TouchableOpacity
                            style={styles.addBtn}
                            onPress={() => addItemToCart(activeRestaurant, menuItem)}
                          >
                            <Text style={styles.addBtnText}>+ ADD</Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    );
                  })}
                </ScrollView>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Cart Modal */}
      <Modal
        visible={cartOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setCartOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { maxHeight: "88%" }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Your Cart</Text>
              <TouchableOpacity onPress={() => setCartOpen(false)}>
                <Text style={styles.closeText}>✕</Text>
              </TouchableOpacity>
            </View>

            {cart.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={{ fontSize: 40, marginBottom: 8 }}>🛒</Text>
                <Text style={styles.emptyTitle}>Your cart is empty</Text>
                <Text style={styles.emptySub}>
                  Pick a restaurant and add delicious items to get started.
                </Text>
              </View>
            ) : (
              <ScrollView>
                <Text style={styles.cartFromText}>
                  From <Text style={{ fontWeight: "700" }}>{cart[0].restaurantName}</Text> •{" "}
                  {selectedLocation}
                </Text>

                {cart.map((item) => (
                  <View key={item.itemId} style={styles.cartRow}>
                    <View style={{ flex: 1, paddingRight: 10 }}>
                      <View style={{ flexDirection: "row", alignItems: "center" }}>
                        {renderDietDot(item.veg)}
                        <Text style={styles.cartItemName}>{item.name}</Text>
                      </View>
                      <Text style={styles.cartItemPrice}>
                        ₹{item.price * item.qty}
                      </Text>
                    </View>
                    <View style={styles.stepper}>
                      <TouchableOpacity
                        style={styles.stepperBtn}
                        onPress={() => changeQty(item.itemId, -1)}
                      >
                        <Text style={styles.stepperBtnText}>−</Text>
                      </TouchableOpacity>
                      <Text style={styles.stepperQty}>{item.qty}</Text>
                      <TouchableOpacity
                        style={styles.stepperBtn}
                        onPress={() => changeQty(item.itemId, 1)}
                      >
                        <Text style={styles.stepperBtnText}>+</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}

                {/* Promo Input */}
                <View style={styles.promoRow}>
                  <TextInput
                    style={styles.promoInput}
                    placeholder="Promo code (SAVE20)"
                    autoCapitalize="characters"
                    value={promoInput}
                    onChangeText={setPromoInput}
                  />
                  <TouchableOpacity style={styles.applyBtn} onPress={handleApplyPromo}>
                    <Text style={styles.applyBtnText}>Apply</Text>
                  </TouchableOpacity>
                </View>
                {promoApplied && (
                  <Text style={styles.promoSuccess}>
                    ✓ SAVE20 applied — saving ₹{discount}
                  </Text>
                )}

                {/* Bill Summary */}
                <View style={styles.billBox}>
                  <View style={styles.billRow}>
                    <Text style={styles.billLabel}>Item Total</Text>
                    <Text style={styles.billVal}>₹{subtotal}</Text>
                  </View>
                  {discount > 0 && (
                    <View style={styles.billRow}>
                      <Text style={[styles.billLabel, { color: "#1b8a3e" }]}>
                        Promo Discount
                      </Text>
                      <Text style={[styles.billVal, { color: "#1b8a3e" }]}>
                        −₹{discount}
                      </Text>
                    </View>
                  )}
                  <View style={styles.billRow}>
                    <Text style={styles.billLabel}>Delivery Fee</Text>
                    <Text style={styles.billVal}>
                      {deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}
                    </Text>
                  </View>
                  <View style={styles.billRow}>
                    <Text style={styles.billLabel}>GST & Charges (5%)</Text>
                    <Text style={styles.billVal}>₹{taxes}</Text>
                  </View>
                  <View style={styles.billTotalRow}>
                    <Text style={styles.billTotalLabel}>To Pay</Text>
                    <Text style={styles.billTotalVal}>₹{grandTotal}</Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={[styles.primaryBtn, { marginTop: 14, width: "100%" }]}
                  onPress={placeOrder}
                >
                  <Text style={styles.primaryBtnText}>
                    Place Order • ₹{grandTotal}
                  </Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* Live Order Tracker Modal */}
      <Modal
        visible={trackerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setTrackerOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Live Order Tracker</Text>
              <TouchableOpacity onPress={() => setTrackerOpen(false)}>
                <Text style={styles.closeText}>✕</Text>
              </TouchableOpacity>
            </View>

            {!activeOrder ? (
              <View style={styles.emptyBox}>
                <Text style={{ fontSize: 38, marginBottom: 8 }}>🛵</Text>
                <Text style={styles.emptyTitle}>No active order</Text>
                <Text style={styles.emptySub}>
                  Place an order to track your delivery live.
                </Text>
              </View>
            ) : (
              <View>
                <View style={styles.trackerTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.orderId}>Order #{activeOrder.id}</Text>
                    <Text style={styles.modalSub}>
                      {activeOrder.restaurantName} • ₹{activeOrder.total}
                    </Text>
                  </View>
                  {activeOrder.stageIndex < ORDER_STAGES.length - 1 ? (
                    <TouchableOpacity
                      style={styles.sortBtn}
                      onPress={advanceOrderStage}
                    >
                      <Text style={styles.sortBtnText}>Next Step →</Text>
                    </TouchableOpacity>
                  ) : (
                    <Text style={{ color: "#1b8a3e", fontWeight: "700" }}>
                      ✓ Completed
                    </Text>
                  )}
                </View>

                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${
                          ((activeOrder.stageIndex + 1) / ORDER_STAGES.length) *
                          100
                        }%`,
                      },
                    ]}
                  />
                </View>

                {ORDER_STAGES.map((st, idx) => {
                  const isDone = idx < activeOrder.stageIndex;
                  const isActive = idx === activeOrder.stageIndex;
                  return (
                    <View
                      key={st.title}
                      style={[
                        styles.stepCard,
                        isDone && styles.stepDone,
                        isActive && styles.stepActive,
                      ]}
                    >
                      <Text style={{ fontSize: 18, marginRight: 10 }}>
                        {isDone ? "✅" : isActive ? "🔥" : "⏳"}
                      </Text>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.stepTitle}>{st.title}</Text>
                        <Text style={styles.stepDesc}>{st.desc}</Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e8e8e8",
  },
  locationBtn: { flex: 1, paddingRight: 10 },
  brandText: { fontSize: 18, fontWeight: "800", color: "#ff5200" },
  locationText: { fontSize: 12, color: "#686b78", fontWeight: "600", marginTop: 2 },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  iconBtn: {
    backgroundColor: "#f3f4f6",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
  },
  iconBtnText: { fontSize: 15 },
  cartBtn: {
    backgroundColor: "#ff5200",
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 10,
  },
  cartBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  searchRow: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingBottom: 12,
    paddingTop: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    position: "relative",
  },
  searchInput: {
    backgroundColor: "#f3f4f6",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: "#1c1c1c",
  },
  clearSearch: { position: "absolute", right: 28, top: 18 },
  listContent: { padding: 16, paddingBottom: 40 },
  banner: {
    backgroundColor: "#ff5200",
    borderRadius: 14,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  bannerTitle: { color: "#fff", fontSize: 17, fontWeight: "800" },
  bannerSub: { color: "#ffe7d9", fontSize: 12, marginTop: 3 },
  promoBadge: {
    backgroundColor: "rgba(255,255,255,0.22)",
    borderWidth: 1,
    borderColor: "#fff",
    borderStyle: "dashed",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  promoBadgeText: { color: "#fff", fontWeight: "800", fontSize: 12 },
  categoriesWrap: { gap: 8, paddingBottom: 14 },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e2e2e2",
  },
  catPillActive: { backgroundColor: "#ff5200", borderColor: "#ff5200" },
  catText: { fontSize: 13, fontWeight: "600", color: "#333" },
  catTextActive: { color: "#fff" },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: "#1c1c1c" },
  sortBtn: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  sortBtnText: { fontSize: 12, fontWeight: "600", color: "#333" },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    marginBottom: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#ececec",
  },
  cardThumb: {
    height: 130,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  offerTag: {
    position: "absolute",
    left: 10,
    bottom: 10,
    backgroundColor: "rgba(28,28,28,0.85)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  offerTagText: { color: "#fff", fontSize: 11, fontWeight: "700" },
  cardBody: { padding: 14 },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitle: { fontSize: 16, fontWeight: "700", color: "#1c1c1c", flex: 1 },
  ratingBadge: {
    backgroundColor: "#1b8a3e",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  ratingText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  cardCuisine: { color: "#686b78", fontSize: 13, marginTop: 3, marginBottom: 10 },
  cardMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
    paddingTop: 8,
  },
  metaText: { fontSize: 12, fontWeight: "600", color: "#686b78" },
  emptyBox: {
    alignItems: "center",
    padding: 32,
    backgroundColor: "#fff",
    borderRadius: 14,
  },
  emptyTitle: { fontSize: 16, fontWeight: "700", color: "#1c1c1c" },
  emptySub: {
    fontSize: 13,
    color: "#686b78",
    textAlign: "center",
    marginTop: 4,
    marginBottom: 14,
  },
  primaryBtn: {
    backgroundColor: "#ff5200",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  primaryBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 18,
    paddingBottom: 28,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    marginBottom: 12,
  },
  modalTitle: { fontSize: 17, fontWeight: "800", color: "#1c1c1c" },
  modalSub: { fontSize: 12, color: "#686b78", marginTop: 2 },
  closeText: { fontSize: 18, color: "#555", paddingHorizontal: 6 },
  locOption: {
    paddingVertical: 13,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 6,
    backgroundColor: "#f8f9fa",
  },
  locOptionActive: { backgroundColor: "#fff3ed" },
  locOptionText: { fontSize: 14, color: "#222" },
  menuRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  dietBox: {
    width: 12,
    height: 12,
    borderWidth: 1.5,
    borderRadius: 2,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 6,
  },
  dietDot: { width: 6, height: 6, borderRadius: 3 },
  menuName: { fontSize: 14, fontWeight: "700", color: "#1c1c1c", flexShrink: 1 },
  menuPrice: { fontSize: 13, fontWeight: "700", marginTop: 3, color: "#222" },
  menuDesc: { fontSize: 12, color: "#686b78", marginTop: 2 },
  addBtn: {
    borderWidth: 1,
    borderColor: "#ff5200",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: "#fff3ed",
  },
  addBtnText: { color: "#ff5200", fontWeight: "800", fontSize: 12 },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ff5200",
    borderRadius: 8,
    backgroundColor: "#fff3ed",
  },
  stepperBtn: { paddingHorizontal: 10, paddingVertical: 6 },
  stepperBtnText: { color: "#ff5200", fontWeight: "800", fontSize: 16 },
  stepperQty: {
    color: "#ff5200",
    fontWeight: "800",
    minWidth: 18,
    textAlign: "center",
  },
  cartFromText: { fontSize: 12, color: "#686b78", marginBottom: 10 },
  cartRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  cartItemName: { fontSize: 14, fontWeight: "600", color: "#1c1c1c", flexShrink: 1 },
  cartItemPrice: { fontSize: 13, color: "#686b78", marginTop: 2 },
  promoRow: { flexDirection: "row", gap: 8, marginTop: 14 },
  promoInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontWeight: "600",
  },
  applyBtn: {
    borderWidth: 1,
    borderColor: "#ff5200",
    borderRadius: 8,
    paddingHorizontal: 16,
    justifyContent: "center",
  },
  applyBtnText: { color: "#ff5200", fontWeight: "700" },
  promoSuccess: {
    color: "#1b8a3e",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 6,
  },
  billBox: {
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
    padding: 12,
    marginTop: 14,
  },
  billRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 5,
  },
  billLabel: { fontSize: 13, color: "#555" },
  billVal: { fontSize: 13, fontWeight: "600", color: "#222" },
  billTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#e2e2e2",
    paddingTop: 8,
    marginTop: 4,
  },
  billTotalLabel: { fontSize: 15, fontWeight: "800", color: "#1c1c1c" },
  billTotalVal: { fontSize: 15, fontWeight: "800", color: "#1c1c1c" },
  trackerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  orderId: { fontSize: 15, fontWeight: "800", color: "#1c1c1c" },
  progressTrack: {
    height: 8,
    backgroundColor: "#e5e7eb",
    borderRadius: 999,
    overflow: "hidden",
    marginBottom: 14,
  },
  progressFill: { height: "100%", backgroundColor: "#ff5200" },
  stepCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 11,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#eee",
    backgroundColor: "#f8f9fa",
    marginBottom: 8,
    opacity: 0.55,
  },
  stepDone: { opacity: 1, borderColor: "#b7e4c7", backgroundColor: "#f0fdf4" },
  stepActive: { opacity: 1, borderColor: "#ff5200", backgroundColor: "#fff3ed" },
  stepTitle: { fontSize: 13, fontWeight: "700", color: "#1c1c1c" },
  stepDesc: { fontSize: 12, color: "#686b78" },
});
