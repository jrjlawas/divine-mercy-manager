export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthUser {
  uid: string;
  username: string;
  firstname: string;
  lastname: string;
  role?: string;
  status?: string;
}

export interface LoginResponse {
  user: AuthUser;
}

export interface RegisterCredentials {
  firstname: string;
  lastname: string;
  username: string;
  password: string;
}
