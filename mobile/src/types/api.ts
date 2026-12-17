export type TrustTier = 'new' | 'established' | 'trusted';

export type TaskStatus =
  | 'open'
  | 'claimed'
  | 'in_progress'
  | 'completed'
  | 'confirmed'
  | 'cancelled'
  | 'expired'
  | 'missed_deadline'
  | 'disputed';

export interface UserSummary {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  avgRating: number | null;
  trustTier: TrustTier;
}

export interface UserDto {
  id: string;
  fullName: string;
  email: string;
  schoolEmail: string;
  matricNumber: string;
  phone: string | null;
  isVerified: boolean;
  trustTier: TrustTier;
  avgRating: number | null;
  avatarUrl: string | null;
  createdAt: string;
}

export interface PublicUserDto {
  id: string;
  fullName: string;
  matricNumber: string;
  trustTier: TrustTier;
  avgRating: number | null;
  avatarUrl: string | null;
  createdAt: string;
}

export interface TaskDto {
  id: string;
  title: string;
  description: string;
  proofRequirement: string;
  status: TaskStatus;
  taskPrice: number;
  transportEstimate: number;
  totalPrice: number;
  locationName: string;
  distanceMeters: number | null;
  deadlineAt: string | null;
  createdAt: string;
  claimedAt: string | null;
  completedAt: string | null;
  confirmedAt: string | null;
  proofPhotoUrl: string | null;
  poster: UserSummary;
  doer: UserSummary | null;
}

export interface TaskPageResponse {
  tasks: TaskDto[];
  nextCursor: string | null;
}

export interface AuthTokenResponse {
  message: string;
  token: string;
  user: UserDto;
}

export interface SignUpResponse {
  message: string;
  user: UserDto;
}

export interface TaskResponse {
  message?: string;
  task: TaskDto;
}

export interface PublicProfileResponse {
  user: PublicUserDto;
  posted: TaskDto[];
  completed: TaskDto[];
  ratingsCount: number;
}

export interface ApiErrorPayload {
  error?: {
    message?: string;
    code?: string;
    fieldErrors?: Record<string, string>;
  };
}
