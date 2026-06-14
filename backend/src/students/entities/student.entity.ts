import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany, CreateDateColumn } from 'typeorm';
import { Plan } from '../../plans/entities/plan.entity';
import { Monthly } from '../../monthlies/entities/monthly.entity';
import { Attendance } from '../../attendances/entities/attendance.entity';

@Entity('gym_students')
export class Student {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column()
  phone: string;

  @Column()
  planId: string;

  @ManyToOne(() => Plan, { eager: false })
  @JoinColumn({ name: 'planId' })
  plan: Plan;

  @Column({ default: 'active' })
  status: 'active' | 'inactive' | 'suspended';

  @Column({ type: 'date' })
  enrollmentDate: string;

  @Column({ type: 'date' })
  birthDate: string;

  @Column({ nullable: true })
  photo?: string;

  @OneToMany(() => Monthly, (m) => m.student)
  monthlies: Monthly[];

  @OneToMany(() => Attendance, (a) => a.student)
  attendances: Attendance[];

  @CreateDateColumn()
  createdAt: Date;
}
