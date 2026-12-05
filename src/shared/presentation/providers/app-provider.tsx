import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createContext, useContext, useState, type PropsWithChildren } from 'react';

import type { AppServices } from '@/app.composition';

const ServicesContext = createContext<AppServices | null>(null);

export function AppProvider({ services, children }: PropsWithChildren<{ services: AppServices }>) {
  const [client] = useState(() => new QueryClient({
    defaultOptions: { queries: { staleTime: 30_000, retry: false, networkMode: 'always' }, mutations: { networkMode: 'always' } },
  }));
  return (
    <ServicesContext.Provider value={services}>
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    </ServicesContext.Provider>
  );
}

export function useAppServices() {
  const services = useContext(ServicesContext);
  if (!services) throw new Error('Falta el proveedor de la aplicación.');
  return services;
}
