import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { TargetFormData } from '../../shared/contracts';
import { runGas } from '@/lib/gas';
import { ACTIVE_TARGET_GROUPS_QUERY_KEY } from './queryKeys';

export const useAddTarget = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData: TargetFormData) => {
      return runGas('addTarget', formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ACTIVE_TARGET_GROUPS_QUERY_KEY,
      });
    },
  });
};
