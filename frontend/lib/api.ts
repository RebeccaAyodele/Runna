const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
const REQUEST_TIMEOUT_MS = 15_000;

export const TASK_PAGE_SIZE = 10;


const TRUST_TIERS = ["new", "established", "trusted"] as const;

export type TrustTier = (typeof TRUST_TIERS)[number];

const TASK_STATUSES = [
  "open",
  "claimed",
  "in_progress",
  "completed",
  "confirmed",
  "expired",
  "missed_deadline",
  "disputed",
] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];

export type User = {
  id: string;
  fullName: string;
  matricNumber: string;
  schoolEmail: string;
  avatarUrl: string | null;
  avgRating: number | null;
  trustTier: TrustTier;
};

export type AuthResult = {
  user: User;
  token: string;
};

export type SignUpInput = {
  fullName: string;
  matricNumber: string;
  schoolEmail: string;
  password: string;
};

export type SignInInput = {
  schoolEmail: string;
  password: string;
};

export type VerifyEmailInput = {
  schoolEmail: string;
  code: string;
};

export type ResetPasswordInput = {
  schoolEmail: string;
  code: string;
  password: string;
};

export type UserSummary = {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  avgRating: number | null;
  trustTier: TrustTier;
};

export type Task = {
  id: string;
  title: string;
  description: string;
  proofRequirement: string;
  status: TaskStatus;
  taskPrice: number;
  transportEstimate: number;
  totalPrice: number;
  locationName: string | null;
  distanceMeters: number | null;
  deadlineAt: string | null;
  createdAt: string;
  claimedAt: string | null;
  completedAt: string | null;
  confirmedAt: string | null;
  poster: UserSummary;
  doer: UserSummary | null;
  proofPhotoUrl: string | null;
};

export type TaskPage = {
  tasks: Task[];
  nextCursor: string | null;
};

export type PublicProfile = {
  user: User;
  posted: Task[];
  completed: Task[];
  ratingsCount: number;
};

export type CreateTaskInput = {
  title: string;
  description: string;
  proofRequirement: string;
  taskPrice: number;
  locationName: string;
  deadlineAt: string | null;
};

export type TaskFeedQuery = {
  cursor?: string | null;
  search?: string;
  limit?: number;
};

export class ApiError extends Error {
  readonly status: number;
  readonly code: string | null;
  readonly fieldErrors: Record<string, string>;

  constructor(message: string, options: { status: number; code?: string | null; fieldErrors?: Record<string, string> }) {
    super(message);
    this.name = "ApiError";
    this.status = options.status;
    this.code = options.code ?? null;
    this.fieldErrors = options.fieldErrors ?? {};
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readString(source: Record<string, unknown>, key: string): string | null {
  const value = source[key];
  return typeof value === "string" && value.length > 0 ? value : null;
}

function defaultMessageFor(status: number): string {
  if (status === 0) return "We couldn't reach Runna. Check your connection and try again.";
  if (status === 401) return "Those details don't match an account. Check them and try again.";
  if (status === 409) return "An account with those details already exists.";
  if (status === 429) return "Too many attempts. Wait a moment before trying again.";
  if (status >= 500) return "Runna is having a moment. Try again shortly.";
  return "Something went wrong. Try again.";
}

function parseFieldErrors(value: unknown): Record<string, string> {
  if (!isRecord(value)) return {};
  const fieldErrors: Record<string, string> = {};
  for (const [field, message] of Object.entries(value)) {
    if (typeof message === "string") fieldErrors[field] = message;
    else if (Array.isArray(message) && typeof message[0] === "string") fieldErrors[field] = message[0];
  }
  return fieldErrors;
}

function toApiError(status: number, body: unknown): ApiError {
  const envelope = isRecord(body) ? body : {};
  const payload = isRecord(envelope.error) ? envelope.error : envelope;
  const message = readString(payload, "message") ?? defaultMessageFor(status);
  const code = readString(payload, "code");
  const fieldErrors = parseFieldErrors(payload.fields ?? payload.fieldErrors ?? payload.errors);
  return new ApiError(message, { status, code, fieldErrors });
}

/**
 * The backend is the source of truth for the user record, so we check the shape
 * rather than casting — a contract mismatch surfaces as a clean error message
 * instead of an undefined read somewhere deep in a screen.
 */
function parseUser(value: unknown): User {
  if (!isRecord(value)) throw new ApiError("Unexpected response from Runna. Try again.", { status: 502 });
  const id = readString(value, "id");
  const fullName = readString(value, "fullName");
  const matricNumber = readString(value, "matricNumber");
  const schoolEmail = readString(value, "schoolEmail") ?? "";
  const trustTier = TRUST_TIERS.find((tier) => tier === value.trustTier) ?? "new";
  if (!id || !fullName || !matricNumber || !trustTier) {
    throw new ApiError("Unexpected response from Runna. Try again.", { status: 502 });
  }
  return {
    id,
    fullName,
    matricNumber,
    schoolEmail,
    trustTier,
    avatarUrl: readString(value, "avatarUrl"),
    avgRating: typeof value.avgRating === "number" ? value.avgRating : null,
  };
}

function parseAuthResult(value: unknown): AuthResult {
  if (!isRecord(value)) throw new ApiError("Unexpected response from Runna. Try again.", { status: 502 });
  const token = readString(value, "token");
  if (!token) throw new ApiError("Runna didn't return a session. Try again.", { status: 502 });
  return { token, user: parseUser(value.user) };
}

async function readBody(response: Response): Promise<unknown> {
  if (response.status === 204) return null;
  const text = await response.text();
  if (text.length === 0) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

async function request(path: string, init: { method: string; body?: unknown; formData?: FormData; token?: string }): Promise<unknown> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (init.body !== undefined) headers["Content-Type"] = "application/json";
  if (init.token) headers.Authorization = `Bearer ${init.token}`;
  const payload = init.formData ?? (init.body === undefined ? undefined : JSON.stringify(init.body));

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: init.method,
      headers,
      body: payload,
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch {
    throw new ApiError(defaultMessageFor(0), { status: 0, code: "NETWORK_ERROR" });
  }

  const body = await readBody(response);
  if (!response.ok) throw toApiError(response.status, body);
  return body;
}

export async function signUp(input: SignUpInput): Promise<void> {
  await request("/auth/signup", { method: "POST", body: input });
}

export async function signIn(input: SignInInput): Promise<AuthResult> {
  return parseAuthResult(await request("/auth/login", { method: "POST", body: input }));
}

export async function verifyEmail(input: VerifyEmailInput): Promise<AuthResult> {
  return parseAuthResult(await request("/auth/verify-email", { method: "POST", body: input }));
}

export async function resendVerification(schoolEmail: string): Promise<void> {
  await request("/auth/resend-verification", { method: "POST", body: { schoolEmail } });
}

export async function requestPasswordReset(schoolEmail: string): Promise<void> {
  await request("/auth/forgot-password", { method: "POST", body: { schoolEmail } });
}

export async function resetPassword(input: ResetPasswordInput): Promise<AuthResult> {
  return parseAuthResult(await request("/auth/reset-password", { method: "POST", body: input }));
}

export async function getCurrentUser(token: string): Promise<User> {
  return parseUser(await request("/auth/me", { method: "GET", token }));
}

// Tasks, profiles, ratings and disputes

function readNumber(source: Record<string, unknown>, key: string): number | null {
  const value = source[key];
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim().length > 0) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

function readIsoDate(source: Record<string, unknown>, key: string): string | null {
  const value = readString(source, key);
  if (value === null) return null;
  return Number.isNaN(new Date(value).getTime()) ? null : value;
}

function parseUserSummary(value: unknown): UserSummary {
  if (!isRecord(value)) throw new ApiError("Unexpected response from Runna. Try again.", { status: 502 });
  const id = readString(value, "id");
  const fullName = readString(value, "fullName");
  const trustTier = TRUST_TIERS.find((tier) => tier === value.trustTier) ?? "new";
  if (!id || !fullName || !trustTier) throw new ApiError("Unexpected response from Runna. Try again.", { status: 502 });
  return { id, fullName, trustTier, avatarUrl: readString(value, "avatarUrl"), avgRating: readNumber(value, "avgRating") };
}

function parseTask(value: unknown): Task {
  if (!isRecord(value)) throw new ApiError("Unexpected response from Runna. Try again.", { status: 502 });

  const id = readString(value, "id");
  const title = readString(value, "title");
  const proofRequirement = readString(value, "proofRequirement") ?? "";
  const status = TASK_STATUSES.find((candidate) => candidate.toLowerCase() === String(value.status).toLowerCase());
  const taskPrice = readNumber(value, "taskPrice");
  const transportEstimate = readNumber(value, "transportEstimate") ?? 0;
  const createdAt = readIsoDate(value, "createdAt");

  if (!id || !title || !status || taskPrice === null || transportEstimate === null || !createdAt) {
    throw new ApiError("Unexpected response from Runna. Try again.", { status: 502 });
  }

  return {
    id,
    title,
    description: readString(value, "description") ?? "",
    proofRequirement,
    status,
    taskPrice,
    transportEstimate,
    totalPrice: readNumber(value, "totalPrice") ?? taskPrice + transportEstimate,
    locationName: readString(value, "locationName"),
    distanceMeters: readNumber(value, "distanceMeters"),
    deadlineAt: readIsoDate(value, "deadlineAt"),
    createdAt,
    claimedAt: readIsoDate(value, "claimedAt"),
    completedAt: readIsoDate(value, "completedAt"),
    confirmedAt: readIsoDate(value, "confirmedAt"),
    poster: parseUserSummary(value.poster),
    doer: value.doer == null ? null : parseUserSummary(value.doer),
    proofPhotoUrl: readString(value, "proofPhotoUrl"),
  };
}

function parseTaskEnvelope(value: unknown): Task {
  if (isRecord(value) && isRecord(value.task)) return parseTask(value.task);
  return parseTask(value);
}

function parseTaskList(value: unknown): Task[] {
  return Array.isArray(value) ? value.map(parseTask) : [];
}

function parseTaskPage(value: unknown): TaskPage {
  if (Array.isArray(value)) return { tasks: parseTaskList(value), nextCursor: null };
  if (!isRecord(value)) throw new ApiError("Unexpected response from Runna. Try again.", { status: 502 });
  return { tasks: parseTaskList(value.tasks ?? value.data), nextCursor: readString(value, "nextCursor") };
}

export async function listTasks(token: string, query: TaskFeedQuery = {}): Promise<TaskPage> {
  const params = new URLSearchParams({ limit: String(query.limit ?? TASK_PAGE_SIZE) });
  if (query.cursor) params.set("cursor", query.cursor);
  if (query.search) params.set("search", query.search);
  return parseTaskPage(await request(`/tasks?${params.toString()}`, { method: "GET", token }));
}

export async function getTask(token: string, taskId: string): Promise<Task> {
  return parseTaskEnvelope(await request(`/tasks/${encodeURIComponent(taskId)}`, { method: "GET", token }));
}

export async function createTask(token: string, input: CreateTaskInput): Promise<Task> {
  return parseTaskEnvelope(await request("/tasks", { method: "POST", body: input, token }));
}

export async function claimTask(token: string, taskId: string): Promise<Task> {
  return parseTaskEnvelope(await request(`/tasks/${encodeURIComponent(taskId)}/claim`, { method: "POST", token }));
}

export async function startTask(token: string, taskId: string): Promise<Task> {
  return parseTaskEnvelope(await request(`/tasks/${encodeURIComponent(taskId)}/start`, { method: "POST", token }));
}

export async function completeTask(token: string, taskId: string, photo: File): Promise<Task> {
  const form = new FormData();
  form.append("photo", photo);
  return parseTaskEnvelope(await request(`/tasks/${encodeURIComponent(taskId)}/complete`, { method: "POST", formData: form, token }));
}

export async function completeTaskWithoutPhoto(token: string, taskId: string): Promise<Task> {
  return parseTaskEnvelope(await request(`/tasks/${encodeURIComponent(taskId)}/complete`, { method: "POST", body: {}, token }));
}

export async function confirmTask(token: string, taskId: string): Promise<Task> {
  return parseTaskEnvelope(await request(`/tasks/${encodeURIComponent(taskId)}/confirm`, { method: "POST", token }));
}

export async function disputeTask(token: string, taskId: string, reason: string): Promise<Task> {
  return parseTaskEnvelope(await request(`/tasks/${encodeURIComponent(taskId)}/dispute`, { method: "POST", body: { reason }, token }));
}

export async function rateTask(token: string, input: { taskId: string; score: number; comment: string | null }): Promise<void> {
  await request("/ratings", { method: "POST", body: input, token });
}

export async function getPublicProfile(token: string, userId: string): Promise<PublicProfile> {
  const body = await request(`/users/${encodeURIComponent(userId)}`, { method: "GET", token });
  if (!isRecord(body)) throw new ApiError("Unexpected response from Runna. Try again.", { status: 502 });
  return {
    user: parseUser(body.user ?? body),
    posted: parseTaskList(body.posted),
    completed: parseTaskList(body.completed),
    ratingsCount: readNumber(body, "ratingsCount") ?? 0,
  };
}
