export interface User {
  id: string;
  fullName: string;
  email: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}
