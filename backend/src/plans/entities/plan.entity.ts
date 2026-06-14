import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn } from 'typeorm';
import { Student } from '../../students/entities/student.entity';
import { Monthly } from '../../monthlies/entities/monthly.entity';

@Entity('gym_plans')
export class Plan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column('decimal', { precision: 10, scale: 2 })
  price: number;

  @Column()
  durationMonths: number;

  @Column()
  daysPerWeek: number;

  @Column()
  description: string;

  @Column('text', { array: true, default: [] })
  features: string[];

  @Column({ default: true })
  active: boolean;

  @OneToMany(() => Student, (s) => s.plan)
  students: Student[];

  @OneToMany(() => Monthly, (m) => m.plan)
  monthlies: Monthly[];

  @CreateDateColumn()
  createdAt: Date;
}
