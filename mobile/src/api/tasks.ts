import { apiRequest } from '@/api/client';
import type { TaskPageResponse, TaskResponse } from '@/types/api';

export interface ListTasksParams {
  limit?: number;
  search?: string;
  cursor?: string;
}

export function listTasks(params: ListTasksParams = {}): Promise<TaskPageResponse> {
  const query = new URLSearchParams();
  if (params.limit) query.set('limit', String(params.limit));
  if (params.search?.trim()) query.set('search', params.search.trim());
  if (params.cursor) query.set('cursor', params.cursor);

  const qs = query.toString();
  return apiRequest<TaskPageResponse>(`/tasks${qs ? `?${qs}` : ''}`, {
    method: 'GET',
  });
}

export function getTask(taskId: string): Promise<TaskResponse> {
  return apiRequest<TaskResponse>(`/tasks/${encodeURIComponent(taskId)}`, {
    method: 'GET',
  });
}

export function createTask(payload: {
  title: string;
  description: string;
  locationName: string;
  proofRequirement: string;
  taskPrice: number;
  deadlineAt?: string;
}): Promise<TaskResponse> {
  return apiRequest<TaskResponse>('/tasks', {
    method: 'POST',
    body: payload,
    authenticated: true,
  });
}

export function claimTask(taskId: string): Promise<TaskResponse> {
  return apiRequest<TaskResponse>(`/tasks/${encodeURIComponent(taskId)}/claim`, {
    method: 'POST',
    authenticated: true,
  });
}

export function startTask(taskId: string): Promise<TaskResponse> {
  return apiRequest<TaskResponse>(`/tasks/${encodeURIComponent(taskId)}/start`, {
    method: 'POST',
    authenticated: true,
  });
}

export interface ProofPhotoInput {
  uri: string;
  name?: string;
  type?: string;
}

export function completeTask(
  taskId: string,
  photo?: ProofPhotoInput
): Promise<TaskResponse> {
  if (photo) {
    const formData = new FormData();
    formData.append('photo', {
      uri: photo.uri,
      name: photo.name ?? 'proof.jpg',
      type: photo.type ?? 'image/jpeg',
    } as unknown as Blob);

    return apiRequest<TaskResponse>(`/tasks/${encodeURIComponent(taskId)}/complete`, {
      method: 'POST',
      body: formData,
      authenticated: true,
      timeoutMs: 30_000,
    });
  }

  return apiRequest<TaskResponse>(`/tasks/${encodeURIComponent(taskId)}/complete`, {
    method: 'POST',
    body: {},
    authenticated: true,
  });
}

export function confirmTask(taskId: string): Promise<TaskResponse> {
  return apiRequest<TaskResponse>(`/tasks/${encodeURIComponent(taskId)}/confirm`, {
    method: 'POST',
    authenticated: true,
  });
}

export function disputeTask(taskId: string): Promise<TaskResponse> {
  return apiRequest<TaskResponse>(`/tasks/${encodeURIComponent(taskId)}/dispute`, {
    method: 'POST',
    authenticated: true,
  });
}

export function cancelTask(taskId: string): Promise<TaskResponse> {
  return apiRequest<TaskResponse>(`/tasks/${encodeURIComponent(taskId)}/cancel`, {
    method: 'POST',
    authenticated: true,
  });
}
