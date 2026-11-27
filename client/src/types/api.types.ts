export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  details?: unknown;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  tabCounts?: Record<string, number>;
}