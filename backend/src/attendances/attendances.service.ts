import { Injectable, NotFoundException } from '@nestjs/common';
import { AttendancesRepository } from './repositories/attendances.repository';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { UpdateAttendanceDto } from './dto/update-attendance.dto';

@Injectable()
export class AttendancesService {
  constructor(private readonly attendancesRepository: AttendancesRepository) {}

  findAll() {
    return this.attendancesRepository.findAll();
  }

  findByStudent(studentId: string) {
    return this.attendancesRepository.findByStudent(studentId);
  }

  findByDate(date: string) {
    return this.attendancesRepository.findByDate(date);
  }

  async findOne(id: string) {
    const attendance = await this.attendancesRepository.findById(id);
    if (!attendance) throw new NotFoundException('Frequência não encontrada');
    return attendance;
  }

  create(dto: CreateAttendanceDto) {
    const attendance = this.attendancesRepository.create(dto);
    return this.attendancesRepository.save(attendance);
  }

  async checkOut(id: string) {
    const attendance = await this.findOne(id);
    const now = new Date();
    attendance.checkOut = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    return this.attendancesRepository.save(attendance);
  }

  async update(id: string, dto: UpdateAttendanceDto) {
    const attendance = await this.findOne(id);
    Object.assign(attendance, dto);
    return this.attendancesRepository.save(attendance);
  }

  async remove(id: string) {
    const attendance = await this.findOne(id);
    return this.attendancesRepository.remove(attendance);
  }
}
