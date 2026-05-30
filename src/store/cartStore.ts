import { create } from "zustand";

interface CartState {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  // Actual cart contents can be handled via SWR or fetched globally
}

export const useCartStore = create<CartState>((set) => ({
  isOpen: false,
  setIsOpen: (isOpen: boolean) => set({ isOpen }),
}));
