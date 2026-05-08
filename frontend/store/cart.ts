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

function getProductId(product: Product): string {
  return product.id || product._id || '';
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (product: Product, quantity: number) =>
        set((state) => {
          const productId = getProductId(product);
          const existing = state.items.find((i) => getProductId(i.product) === productId);
          if (existing) {
            return {
              items: state.items.map((i) =>
                getProductId(i.product) === productId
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
          items: state.items.filter((i) => getProductId(i.product) !== productId),
        })),
      updateQuantity: (productId: string, quantity: number) =>
        set((state) => {
          if (quantity <= 0) {
            return {
              items: state.items.filter((i) => getProductId(i.product) !== productId),
            };
          }
          return {
            items: state.items.map((i) =>
              getProductId(i.product) === productId ? { ...i, quantity } : i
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
