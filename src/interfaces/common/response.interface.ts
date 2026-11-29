export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  message: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  lastDocument: unknown | null;
  hasMore: boolean;
  total?: number;
}
