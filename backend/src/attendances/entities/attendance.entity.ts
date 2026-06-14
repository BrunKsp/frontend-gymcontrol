import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { Student } from '../../students/entities/student.entity';

@Entity('gym_attendances')
export class Attendance {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  studentId: string;

  @ManyToOne(() => Student, (s) => s.attendances, { eager: false })
  @JoinColumn({ name: 'studentId' })
  student: Student;

  @Column({ type: 'date' })
  date: string;

  @Column({ type: 'time' })
  checkIn: string;

  @Column({ type: 'time', nullable: true })
  checkOut?: string;

  @CreateDateColumn()
  createdAt: Date;
}
