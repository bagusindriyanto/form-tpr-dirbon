import { runGas } from '@/lib/gas';
import { useQuery } from '@tanstack/react-query';
import { ACTIVE_TARGET_GROUPS_QUERY_KEY } from './queryKeys';

export const useGetActiveTargetGroups = () => {
  return useQuery({
    queryKey: ACTIVE_TARGET_GROUPS_QUERY_KEY,
    queryFn: () => runGas('getActiveTargetGroups'),
    staleTime: 60 * 1000,
  });
};
