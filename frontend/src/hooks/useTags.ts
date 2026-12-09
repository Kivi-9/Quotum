import { useQuery } from '@tanstack/react-query';
import { tagsApi } from '../api/tags.api';

export function useTags() {
  return useQuery({
    queryKey: ['tags'],
    queryFn: () => tagsApi.getAllTags(),
    staleTime: 5 * 60 * 1000,
  });
}
