import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { createTask, getTask, listTasks } from '@/api/tasks';
import { profileKeys } from '@/hooks/useProfile';

export const taskKeys = {
  all: ['tasks'] as const,
  lists: () => [...taskKeys.all, 'list'] as const,
  list: (search: string) => [...taskKeys.lists(), { search }] as const,
  details: () => [...taskKeys.all, 'detail'] as const,
  detail: (id: string) => [...taskKeys.details(), id] as const,
};

export function useInfiniteTasks(search: string) {
  const normalized = search.trim();
  return useInfiniteQuery({
    queryKey: taskKeys.list(normalized),
    queryFn: ({ pageParam }) =>
      listTasks({
        search: normalized || undefined,
        cursor: pageParam,
        limit: 15,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });
}

export function useTaskDetail(taskId: string | undefined) {
  return useQuery({
    queryKey: taskKeys.detail(taskId ?? ''),
    queryFn: async () => {
      const res = await getTask(taskId!);
      return res.task;
    },
    enabled: Boolean(taskId),
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTask,
    onSuccess: (res) => {
      queryClient.setQueryData(taskKeys.detail(res.task.id), res.task);
      void queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: profileKeys.all });
    },
  });
}
