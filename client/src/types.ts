export interface Mark {
  subject: string;
  score: number;
}

export interface Student {
  _id: string;
  name: string;
  rollNumber: string;
  email: string;
  marks: Mark[];
  enrolledAt: string;
  isActive: boolean;
}

export type StudentInput = Omit<Student, "_id">;

export interface StudentListResponse {
  success: boolean;
  data: Student[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface LoginResponse {
  success: boolean;
  accessToken: string;
  refreshToken: string;
}

export interface RegistrationResponse {
  success: boolean;
  message: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

export type StudentSort = "default" | "marks";
