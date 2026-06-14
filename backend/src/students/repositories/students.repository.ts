import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Student } from '../entities/student.entity';

/**
 * Padrão Repository: encapsula o acesso ao banco de dados,
 * isolando a camada de persistência da lógica de negócio.
 */
@Injectable()
export class StudentsRepository {
  constructor(
    @InjectRepository(Student)
    private readonly repo: Repository<Student>,
  ) {}

  findAll() {
    return this.repo.find({ relations: ['plan'] });
  }

  findById(id: string) {
    return this.repo.findOne({ where: { id }, relations: ['plan'] });
  }

  findByEmail(email: string) {
    return this.repo.findOne({ where: { email } });
  }

  findByStatus(status: 'active' | 'inactive' | 'suspended') {
    return this.repo.find({ where: { status }, relations: ['plan'] });
  }

  create(data: Partial<Student>) {
    return this.repo.create(data);
  }

  save(student: Student) {
    return this.repo.save(student);
  }

  async remove(student: Student) {
    return this.repo.remove(student);
  }
}
