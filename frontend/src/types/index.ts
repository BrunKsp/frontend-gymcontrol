export interface Student {
  id: string;
  name: string;
  email: string;
  phone: string;
  planId: string;
  status: 'active' | 'inactive' | 'suspended';
  enrollmentDate: string;
  birthDate: string;
  photo?: string;
}

export interface Plan {
  id: string;
  name: string;
  price: number;
  durationMonths: number;
  daysPerWeek: number;
  description: string;
  features: string[];
  active: boolean;
}

export interface Monthly {
  id: string;
  studentId: string;
  planId: string;
  amount: number;
  dueDate: string;
  paidDate?: string;
  status: 'pending' | 'paid' | 'overdue';
  month: string;
}

export interface Attendance {
  id: string;
  studentId: string;
  date: string;
  checkIn: string;
  checkOut?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'staff';
}
