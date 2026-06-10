import type { Student, Plan, Monthly, Attendance } from '../types';

export const mockPlans: Plan[] = [
  {
    id: '1',
    name: 'Básico',
    price: 89.90,
    durationMonths: 1,
    daysPerWeek: 3,
    description: 'Ideal para quem está começando',
    features: ['3 dias por semana', 'Acesso à musculação', 'Horário livre', 'Avaliação inicial'],
    active: true,
  },
  {
    id: '2',
    name: 'Standard',
    price: 129.90,
    durationMonths: 3,
    daysPerWeek: 4,
    description: 'O mais popular da academia',
    features: ['4 dias por semana', 'Acesso completo', 'Aulas em grupo', 'Avaliação mensal', 'Personal 2x/semana'],
    active: true,
  },
  {
    id: '3',
    name: 'Premium',
    price: 199.90,
    durationMonths: 6,
    daysPerWeek: 6,
    description: 'Para resultados máximos',
    features: ['6 dias por semana', 'Acesso completo', 'Aulas ilimitadas', 'Personal diário', 'Nutricionista', 'Suplemento mensal'],
    active: true,
  },
  {
    id: '4',
    name: 'Anual',
    price: 159.90,
    durationMonths: 12,
    daysPerWeek: 5,
    description: 'Melhor custo-benefício',
    features: ['5 dias por semana', 'Acesso completo', 'Aulas em grupo', 'Avaliação trimestral', 'Personal 1x/semana'],
    active: true,
  },
];

export const mockStudents: Student[] = [
  { id: '1', name: 'Ana Silva', email: 'ana@email.com', phone: '(11) 99999-0001', planId: '2', status: 'active', enrollmentDate: '2024-01-15', birthDate: '1995-03-20' },
  { id: '2', name: 'Bruno Costa', email: 'bruno@email.com', phone: '(11) 99999-0002', planId: '3', status: 'active', enrollmentDate: '2024-02-01', birthDate: '1990-07-14' },
  { id: '3', name: 'Carla Mendes', email: 'carla@email.com', phone: '(11) 99999-0003', planId: '1', status: 'active', enrollmentDate: '2024-03-10', birthDate: '2001-11-05' },
  { id: '4', name: 'Diego Ferreira', email: 'diego@email.com', phone: '(11) 99999-0004', planId: '2', status: 'inactive', enrollmentDate: '2023-11-20', birthDate: '1988-05-22' },
  { id: '5', name: 'Elena Santos', email: 'elena@email.com', phone: '(11) 99999-0005', planId: '4', status: 'active', enrollmentDate: '2024-01-05', birthDate: '1997-09-30' },
  { id: '6', name: 'Felipe Rocha', email: 'felipe@email.com', phone: '(11) 99999-0006', planId: '3', status: 'active', enrollmentDate: '2024-04-01', birthDate: '1993-12-15' },
  { id: '7', name: 'Gabriela Lima', email: 'gabi@email.com', phone: '(11) 99999-0007', planId: '1', status: 'suspended', enrollmentDate: '2023-10-01', birthDate: '2000-02-28' },
  { id: '8', name: 'Henrique Nunes', email: 'henrique@email.com', phone: '(11) 99999-0008', planId: '2', status: 'active', enrollmentDate: '2024-05-15', birthDate: '1985-06-10' },
];

export const mockMonthlies: Monthly[] = [
  { id: '1', studentId: '1', planId: '2', amount: 129.90, dueDate: '2026-06-10', paidDate: '2026-06-05', status: 'paid', month: 'Junho/2026' },
  { id: '2', studentId: '2', planId: '3', amount: 199.90, dueDate: '2026-06-10', status: 'pending', month: 'Junho/2026' },
  { id: '3', studentId: '3', planId: '1', amount: 89.90, dueDate: '2026-06-01', status: 'overdue', month: 'Junho/2026' },
  { id: '4', studentId: '4', planId: '2', amount: 129.90, dueDate: '2026-05-10', status: 'overdue', month: 'Maio/2026' },
  { id: '5', studentId: '5', planId: '4', amount: 159.90, dueDate: '2026-06-05', paidDate: '2026-06-04', status: 'paid', month: 'Junho/2026' },
  { id: '6', studentId: '6', planId: '3', amount: 199.90, dueDate: '2026-06-15', status: 'pending', month: 'Junho/2026' },
  { id: '7', studentId: '8', planId: '2', amount: 129.90, dueDate: '2026-06-15', paidDate: '2026-06-10', status: 'paid', month: 'Junho/2026' },
  { id: '8', studentId: '1', planId: '2', amount: 129.90, dueDate: '2026-05-10', paidDate: '2026-05-08', status: 'paid', month: 'Maio/2026' },
];

export const mockAttendances: Attendance[] = [
  { id: '1',  studentId: '1', date: '2026-06-10', checkIn: '07:30', checkOut: '09:00' },
  { id: '2',  studentId: '2', date: '2026-06-10', checkIn: '08:00', checkOut: '09:30' },
  { id: '3',  studentId: '5', date: '2026-06-10', checkIn: '06:45', checkOut: '08:15' },
  { id: '4',  studentId: '8', date: '2026-06-10', checkIn: '10:00' },
  { id: '5',  studentId: '3', date: '2026-06-09', checkIn: '18:00', checkOut: '19:30' },
  { id: '6',  studentId: '6', date: '2026-06-09', checkIn: '19:00', checkOut: '20:30' },
  { id: '7',  studentId: '1', date: '2026-06-09', checkIn: '07:30', checkOut: '09:00' },
  { id: '8',  studentId: '2', date: '2026-06-09', checkIn: '08:00', checkOut: '09:30' },
  { id: '9',  studentId: '5', date: '2026-06-08', checkIn: '06:45', checkOut: '08:15' },
  { id: '10', studentId: '8', date: '2026-06-08', checkIn: '10:00', checkOut: '11:30' },
  { id: '11', studentId: '3', date: '2026-06-08', checkIn: '09:00', checkOut: '10:30' },
  { id: '12', studentId: '1', date: '2026-06-07', checkIn: '07:30', checkOut: '09:00' },
  { id: '13', studentId: '2', date: '2026-06-07', checkIn: '08:00', checkOut: '09:30' },
  { id: '14', studentId: '6', date: '2026-06-07', checkIn: '18:00', checkOut: '19:30' },
  { id: '15', studentId: '5', date: '2026-06-06', checkIn: '07:00', checkOut: '08:30' },
];
