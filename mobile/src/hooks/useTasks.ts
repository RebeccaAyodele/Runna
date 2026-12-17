import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import {
  cancelTask,
  claimTask,
  completeTask,
  confirmTask,
  createTask,
  disputeTask,
  getTask,
  listTasks,
  startTask,
  type ProofPhotoInput,
} from '@/api/tasks';
import { profileKeys } from '@/hooks/useProfile';
import type { TaskResponse } from '@/types/api';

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

function useTaskTransition<TVariables extends { taskId: string }>(
  mutationFn: (variables: TVariables) => Promise<TaskResponse>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: (res) => {
      queryClient.setQueryData(taskKeys.detail(res.task.id), res.task);
      void queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: profileKeys.all });
    },
  });
}

export function useClaimTask() {
  return useTaskTransition<{ taskId: string }>(({ taskId }) => claimTask(taskId));
}

export function useStartTask() {
  return useTaskTransition<{ taskId: string }>(({ taskId }) => startTask(taskId));
}

export function useCompleteTask() {
  return useTaskTransition<{ taskId: string; photo?: ProofPhotoInput }>(
    ({ taskId, photo }) => completeTask(taskId, photo)
  );
}

export function useConfirmTask() {
  return useTaskTransition<{ taskId: string }>(({ taskId }) => confirmTask(taskId));
}

export function useDisputeTask() {
  return useTaskTransition<{ taskId: string }>(({ taskId }) => disputeTask(taskId));
}

export function useCancelTask() {
  return useTaskTransition<{ taskId: string }>(({ taskId }) => cancelTask(taskId));
}
