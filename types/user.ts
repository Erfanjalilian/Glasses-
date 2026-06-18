export interface User {
  id: number;
  phone: string;
  firstName: string;
  lastName: string;
  role?: 'user' | 'admin'; // Add role field
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserDto {
  phone: string;
  firstName: string;
  lastName: string;
  role?: 'user' | 'admin';
}

export interface UpdateUserDto {
  phone?: string;
  firstName?: string;
  lastName?: string;
  role?: 'user' | 'admin';
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: string[];
}