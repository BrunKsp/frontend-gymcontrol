import { Injectable, NotFoundException } from '@nestjs/common';
import { MonthliesRepository } from './repositories/monthlies.repository';
import { CreateMonthlyDto } from './dto/create-monthly.dto';
import { UpdateMonthlyDto } from './dto/update-monthly.dto';

/**
 * Padrão Strategy aplicado aqui: o método markAsPaid encapsula
 * a estratégia de pagamento, podendo evoluir para diferentes
 * formas de pagamento sem alterar o serviço principal.
 */
@Injectable()
export class MonthliesService {
  constructor(private readonly monthliesRepository: MonthliesRepository) {}

  findAll() {
    return this.monthliesRepository.findAll();
  }

  findByStudent(studentId: string) {
    return this.monthliesRepository.findByStudent(studentId);
  }

  async findOne(id: string) {
    const monthly = await this.monthliesRepository.findById(id);
    if (!monthly) throw new NotFoundException('Mensalidade não encontrada');
    return monthly;
  }

  create(dto: CreateMonthlyDto) {
    const monthly = this.monthliesRepository.create({ ...dto, status: dto.status ?? 'pending' });
    return this.monthliesRepository.save(monthly);
  }

  async update(id: string, dto: UpdateMonthlyDto) {
    const monthly = await this.findOne(id);
    Object.assign(monthly, dto);
    return this.monthliesRepository.save(monthly);
  }

  async markAsPaid(id: string) {
    const monthly = await this.findOne(id);
    monthly.status = 'paid';
    monthly.paidDate = new Date().toISOString().split('T')[0];
    return this.monthliesRepository.save(monthly);
  }

  async remove(id: string) {
    const monthly = await this.findOne(id);
    return this.monthliesRepository.remove(monthly);
  }
}
