import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Attendance } from '../entities/attendance.entity';

@Injectable()
export class AttendancesRepository {
  constructor(
    @InjectRepository(Attendance)
    private readonly repo: Repository<Attendance>,
  ) {}

  findAll() {
    return this.repo.find({ relations: ['student'], order: { date: 'DESC', checkIn: 'DESC' } });
  }

  findById(id: string) {
    return this.repo.findOne({ where: { id }, relations: ['student'] });
  }

  findByStudent(studentId: string) {
    return this.repo.find({ where: { studentId }, order: { date: 'DESC' } });
  }

  findByDate(date: string) {
    return this.repo.find({ where: { date }, relations: ['student'] });
  }

  create(data: Partial<Attendance>) {
    return this.repo.create(data);
  }

  save(attendance: Attendance) {
    return this.repo.save(attendance);
  }

  remove(attendance: Attendance) {
    return this.repo.remove(attendance);
  }
}
