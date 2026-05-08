import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product } from '@/types';

interface CartItem {
  product: Product;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addItem: (product: Product, quantity: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getTotal: () => number;
  getItemsCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (product: Product, quantity: number) =>
        set((state) => {
          const productId = product.id || product._id;
          const existing = state.items.find((i) => (i.product.id || i.product._id) === productId);
          if (existing) {
            return {
              items: state.items.map((i) =>
                (i.product.id || i.product._id) === productId
                  ? { ...i, quantity: i.quantity + quantity }
                  : i
              ),
            };
          }
          return {
            items: [...state.items, { product, quantity }],
          };
        }),
      removeItem: (productId: string) =>
        set((state) => ({
          items: state.items.filter((i) => (i.product.id || i.product._id) !== productId),
        })),
      updateQuantity: (productId: string, quantity: number) =>
        set((state) => {
          if (quantity <= 0) {
            return {
              items: state.items.filter((i) => (i.product.id || i.product._id) !== productId),
            };
          }
          return {
            items: state.items.map((i) =>
              (i.product.id || i.product._id) === productId ? { ...i, quantity } : i
            ),
          };
        }),
      clearCart: () => set({ items: [] }),
      getTotal: () => {
        const { items } = get();
        return items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
      },
      getItemsCount: () => {
        const { items } = get();
        return items.reduce((sum, item) => sum + item.quantity, 0);
      },
    }),
    {
      name: 'cart-store',
    }
  )
);
