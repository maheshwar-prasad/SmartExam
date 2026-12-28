export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  username: string;
  firstName: string;
  lastName: string;
  role: string;
  userId: number;
  organizationId: number | null;
}
