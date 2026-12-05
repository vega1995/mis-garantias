import { create } from 'zustand';

interface Notice {
  message: string;
  show: (message: string) => void;
}

let timeout: ReturnType<typeof setTimeout> | undefined;
export const useNotice = create<Notice>((set) => ({
  message: '',
  show: (message) => {
    clearTimeout(timeout);
    set({ message });
    timeout = setTimeout(() => set({ message: '' }), 2600);
  },
}));
