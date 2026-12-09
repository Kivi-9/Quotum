import { apiClient } from './client';
import { Tag } from '../types';

export const tagsApi = {
  getAllTags: () => apiClient.get<Tag[]>('/tags').then((r) => r.data),
};
