import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { StudentsModule } from './students/students.module';
import { PlansModule } from './plans/plans.module';
import { MonthliesModule } from './monthlies/monthlies.module';
import { AttendancesModule } from './attendances/attendances.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { User } from './auth/entities/user.entity';
import { Student } from './students/entities/student.entity';
import { Plan } from './plans/entities/plan.entity';
import { Monthly } from './monthlies/entities/monthly.entity';
import { Attendance } from './attendances/entities/attendance.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        url: config.get('DATABASE_URL'),
        entities: [User, Student, Plan, Monthly, Attendance],
        migrations: ['dist/database/migrations/*.js'],
        migrationsTableName: 'gym_migrations',
        synchronize: config.get('NODE_ENV') !== 'production',
        ssl: { rejectUnauthorized: false },
      }),
    }),
    AuthModule,
    StudentsModule,
    PlansModule,
    MonthliesModule,
    AttendancesModule,
    DashboardModule,
  ],
})
export class AppModule {}
