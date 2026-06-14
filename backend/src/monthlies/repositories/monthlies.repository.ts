import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Monthly } from '../entities/monthly.entity';

@Injectable()
export class MonthliesRepository {
  constructor(
    @InjectRepository(Monthly)
    private readonly repo: Repository<Monthly>,
  ) {}

  findAll() {
    return this.repo.find({ relations: ['student', 'plan'] });
  }

  findById(id: string) {
    return this.repo.findOne({ where: { id }, relations: ['student', 'plan'] });
  }

  findByStudent(studentId: string) {
    return this.repo.find({ where: { studentId }, relations: ['plan'] });
  }

  findByStatus(status: 'pending' | 'paid' | 'overdue') {
    return this.repo.find({ where: { status }, relations: ['student', 'plan'] });
  }

  create(data: Partial<Monthly>) {
    return this.repo.create(data);
  }

  save(monthly: Monthly) {
    return this.repo.save(monthly);
  }

  remove(monthly: Monthly) {
    return this.repo.remove(monthly);
  }
}
