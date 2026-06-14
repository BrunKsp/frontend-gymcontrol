import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Student } from '../students/entities/student.entity';
import { Monthly } from '../monthlies/entities/monthly.entity';
import { Attendance } from '../attendances/entities/attendance.entity';

/**
 * Padrão Facade: DashboardService agrega dados de múltiplos
 * repositórios em uma única interface simples para o frontend.
 */
@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Student)
    private readonly studentRepo: Repository<Student>,
    @InjectRepository(Monthly)
    private readonly monthlyRepo: Repository<Monthly>,
    @InjectRepository(Attendance)
    private readonly attendanceRepo: Repository<Attendance>,
  ) {}

  async getStats() {
    const [totalStudents, activeStudents] = await Promise.all([
      this.studentRepo.count(),
      this.studentRepo.count({ where: { status: 'active' } }),
    ]);

    const monthlies = await this.monthlyRepo.find();
    const pendingMonthlies = monthlies.filter((m) => m.status === 'pending').length;
    const overdueMonthlies = monthlies.filter((m) => m.status === 'overdue').length;
    const monthlyRevenue = monthlies
      .filter((m) => m.status === 'paid')
      .reduce((sum, m) => sum + Number(m.amount), 0);

    const today = new Date().toISOString().split('T')[0];
    const todayAttendances = await this.attendanceRepo.count({ where: { date: today } });

    return {
      totalStudents,
      activeStudents,
      pendingMonthlies,
      overdueMonthlies,
      monthlyRevenue,
      todayAttendances,
    };
  }
}
