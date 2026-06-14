import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { User } from '../auth/entities/user.entity';
import { Student } from '../students/entities/student.entity';
import { Plan } from '../plans/entities/plan.entity';
import { Monthly } from '../monthlies/entities/monthly.entity';
import { Attendance } from '../attendances/entities/attendance.entity';

dotenv.config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  entities: [User, Student, Plan, Monthly, Attendance],
  migrations: ['src/database/migrations/*.ts'],
  migrationsTableName: 'gym_migrations',
  synchronize: false,
});
