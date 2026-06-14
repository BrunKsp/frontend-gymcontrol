import { Injectable, NotFoundException } from '@nestjs/common';
import { PlansRepository } from './repositories/plans.repository';
import { CreatePlanDto } from './dto/create-plan.dto';
import { UpdatePlanDto } from './dto/update-plan.dto';

@Injectable()
export class PlansService {
  constructor(private readonly plansRepository: PlansRepository) {}

  findAll() {
    return this.plansRepository.findAll();
  }

  findActive() {
    return this.plansRepository.findActive();
  }

  async findOne(id: string) {
    const plan = await this.plansRepository.findById(id);
    if (!plan) throw new NotFoundException('Plano não encontrado');
    return plan;
  }

  create(dto: CreatePlanDto) {
    const plan = this.plansRepository.create({ ...dto, active: dto.active ?? true });
    return this.plansRepository.save(plan);
  }

  async update(id: string, dto: UpdatePlanDto) {
    const plan = await this.findOne(id);
    Object.assign(plan, dto);
    return this.plansRepository.save(plan);
  }

  async remove(id: string) {
    const plan = await this.findOne(id);
    return this.plansRepository.remove(plan);
  }
}
