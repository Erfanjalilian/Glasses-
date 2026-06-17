export interface User {
  id: number;
  phone: string;
  firstName: string;
  lastName: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserDto {
  phone: string;
  firstName: string;
  lastName: string;
}

export interface UpdateUserDto {
  phone?: string;
  firstName?: string;
  lastName?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: string[];
}