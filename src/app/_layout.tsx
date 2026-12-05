import { appServices } from '@/app.composition';
import { AppProvider } from '@/shared/presentation/providers/app-provider';
import { AppShell } from '@/shared/presentation/components/AppShell';

export default function RootLayout() {
  return <AppProvider services={appServices}><AppShell /></AppProvider>;
}
