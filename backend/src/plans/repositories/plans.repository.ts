import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Plan } from '../entities/plan.entity';

@Injectable()
export class PlansRepository {
  constructor(
    @InjectRepository(Plan)
    private readonly repo: Repository<Plan>,
  ) {}

  findAll() {
    return this.repo.find();
  }

  findActive() {
    return this.repo.find({ where: { active: true } });
  }

  findById(id: string) {
    return this.repo.findOne({ where: { id } });
  }

  create(data: Partial<Plan>) {
    return this.repo.create(data);
  }

  save(plan: Plan) {
    return this.repo.save(plan);
  }

  remove(plan: Plan) {
    return this.repo.remove(plan);
  }
}
