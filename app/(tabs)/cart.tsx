import React from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack } from "expo-router";
import { CartItemType } from "../../types/product.interface";
import {
  useCart,
  useClearCart,
  useRemoveCartItem,
  useUpdateCartItem,
} from "../../hooks/useCart";
const CartItem: React.FC<{
  item: CartItemType;
  onDelete: (id: number) => void;
}> = ({ item, onDelete }) => {
  const [quantity, setQuantity] = React.useState(item.quantity);
  const updateMutation = useUpdateCartItem();

  const debounceRef = React.useRef<NodeJS.Timeout | null>(null);

  const handleChangeQuantity = (newQty: number) => {
    if (newQty < 1) return;
    setQuantity(newQty);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      updateMutation.mutate({ id: item.id, quantity: newQty });
    }, 1000);
  };

  return (
    <View style={styles.itemContainer}>
      <Image
        source={{ uri: item.productImage || "https://via.placeholder.com/100" }}
        style={styles.itemImage}
        resizeMode="contain"
      />
      <View style={styles.itemDetails}>
        <Text style={styles.itemName} numberOfLines={2}>
          {item.productName}
        </Text>
        <Text style={styles.itemPrice}>
          {item.price.toLocaleString("vi-VN")} VNĐ
        </Text>

        <View style={styles.quantityContainer}>
          <TouchableOpacity onPress={() => handleChangeQuantity(quantity - 1)}>
            <Ionicons name="remove-circle-outline" size={28} color="#555" />
          </TouchableOpacity>

          <Text style={styles.quantityText}>{quantity}</Text>

          <TouchableOpacity onPress={() => handleChangeQuantity(quantity + 1)}>
            <Ionicons name="add-circle-outline" size={28} color="#555" />
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity onPress={() => onDelete(item.id)}>
        <Ionicons name="trash-outline" size={24} color="#e53e3e" />
      </TouchableOpacity>
    </View>
  );
};

const CartSummary: React.FC<{ total: number; onClear: () => void }> = ({
  total,
  onClear,
}) => (
  <View style={styles.summaryContainer}>
    <View style={styles.summaryRow}>
      <Text style={styles.summaryLabel}>Tạm tính</Text>
      <Text style={styles.summaryValue}>
        {total.toLocaleString("vi-VN")} VNĐ
      </Text>
    </View>
    <View style={styles.summaryRow}>
      <Text style={styles.summaryLabel}>Phí vận chuyển</Text>
      <TextInput keyboardType="numeric" style={styles.textInput} />
    </View>
    <View style={styles.separator} />
    <View style={styles.summaryRow}>
      <Text style={styles.totalLabel}>Tổng cộng</Text>
      <Text style={styles.totalValue}>{total.toLocaleString("vi-VN")} VNĐ</Text>
    </View>

    <TouchableOpacity onPress={onClear} style={styles.clearButton}>
      <Text style={styles.clearButtonText}>🧹 Xóa toàn bộ giỏ hàng</Text>
    </TouchableOpacity>
  </View>
);

export default function CartScreen() {
  const { data, isLoading, isError, refetch } = useCart();
  const deleteMutation = useRemoveCartItem();
  const clearMutation = useClearCart();

  const handleDelete = (id: number) => {
    Alert.alert("Xác nhận", "Bạn có chắc muốn xóa sản phẩm này?", [
      { text: "Hủy" },
      {
        text: "Xóa",
        onPress: () => deleteMutation.mutate(id),
        style: "destructive",
      },
    ]);
  };

  const handleClear = () => {
    Alert.alert("Xác nhận", "Bạn có chắc muốn xóa toàn bộ giỏ hàng?", [
      { text: "Hủy" },
      {
        text: "Xóa tất cả",
        onPress: () => clearMutation.mutate(),
        style: "destructive",
      },
    ]);
  };
  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text>Đang tải giỏ hàng...</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "red" }}>Không thể tải giỏ hàng 😥</Text>
        <TouchableOpacity onPress={() => refetch()} style={styles.retryButton}>
          <Text style={styles.retryText}>Thử lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const cartItems: CartItemType[] = Array.isArray(data?.cartItems)
    ? data.cartItems
    : [];

  const total =
    data?.totalAmount ??
    cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ title: "Giỏ hàng của bạn" }} />
      <FlatList
        data={cartItems}
        renderItem={({ item }) => (
          <CartItem item={item} onDelete={handleDelete} />
        )}
        keyExtractor={(item) => item.id.toString()}
        ListFooterComponent={
          <CartSummary total={total} onClear={handleClear} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="cart-outline" size={80} color="#ccc" />
            <Text style={styles.emptyText}>Giỏ hàng của bạn đang trống</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  itemContainer: {
    flexDirection: "row",
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  itemImage: { width: 80, height: 80, borderRadius: 8 },
  itemDetails: { flex: 1, marginLeft: 15, justifyContent: "space-between" },
  itemName: { fontSize: 16, fontWeight: "600" },
  itemPrice: { fontSize: 16, fontWeight: "bold", color: "#e53e3e" },
  quantityContainer: { flexDirection: "row", alignItems: "center" },
  quantityText: { fontSize: 18, fontWeight: "bold", marginHorizontal: 15 },

  summaryContainer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
    backgroundColor: "#fafafa",
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  summaryLabel: { fontSize: 16, color: "#666" },
  summaryValue: { fontSize: 16, fontWeight: "500" },
  separator: { height: 1, backgroundColor: "#e0e0e0", marginVertical: 10 },
  totalLabel: { fontSize: 18, fontWeight: "bold" },
  totalValue: { fontSize: 18, fontWeight: "bold", color: "#e53e3e" },

  clearButton: {
    marginTop: 10,
    backgroundColor: "#e53e3e",
    paddingVertical: 12,
    borderRadius: 10,
  },
  clearButtonText: {
    textAlign: "center",
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },

  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 100,
  },
  emptyText: { marginTop: 10, fontSize: 16, color: "#888" },

  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  retryButton: {
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: "#007AFF",
    borderRadius: 8,
  },
  retryText: { color: "#fff", fontWeight: "bold" },

  textInput: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    width: 150,
    height: 32,
    paddingHorizontal: 10,
    color: "#333",
  },
});
