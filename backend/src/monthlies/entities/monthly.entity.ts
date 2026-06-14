import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { Student } from '../../students/entities/student.entity';
import { Plan } from '../../plans/entities/plan.entity';

@Entity('gym_monthlies')
export class Monthly {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  studentId: string;

  @ManyToOne(() => Student, (s) => s.monthlies, { eager: false })
  @JoinColumn({ name: 'studentId' })
  student: Student;

  @Column()
  planId: string;

  @ManyToOne(() => Plan, (p) => p.monthlies, { eager: false })
  @JoinColumn({ name: 'planId' })
  plan: Plan;

  @Column('decimal', { precision: 10, scale: 2 })
  amount: number;

  @Column({ type: 'date' })
  dueDate: string;

  @Column({ type: 'date', nullable: true })
  paidDate?: string;

  @Column({ default: 'pending' })
  status: 'pending' | 'paid' | 'overdue';

  @Column()
  month: string;

  @CreateDateColumn()
  createdAt: Date;
}
