import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAppServices } from '@/shared/presentation/providers/app-provider';
import { defaultSettings } from '../constants/default-settings';

const key = ['settings'] as const;

export function useSettings() {
  const services = useAppServices();
  return useQuery({ queryKey: key, queryFn: services.settings.get });
}

export function useSettingsMutation() {
  const services = useAppServices();
  const client = useQueryClient();
  return useMutation({ mutationFn: services.settings.update, onSuccess: (settings) => client.setQueryData(key, settings) });
}

export { defaultSettings };
