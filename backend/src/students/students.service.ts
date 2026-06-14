import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { StudentsRepository } from './repositories/students.repository';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';

@Injectable()
export class StudentsService {
  constructor(private readonly studentsRepository: StudentsRepository) {}

  findAll() {
    return this.studentsRepository.findAll();
  }

  async findOne(id: string) {
    const student = await this.studentsRepository.findById(id);
    if (!student) throw new NotFoundException('Aluno não encontrado');
    return student;
  }

  async create(dto: CreateStudentDto) {
    const exists = await this.studentsRepository.findByEmail(dto.email);
    if (exists) throw new ConflictException('Email já cadastrado');
    const student = this.studentsRepository.create({ ...dto, status: dto.status ?? 'active' });
    return this.studentsRepository.save(student);
  }

  async update(id: string, dto: UpdateStudentDto) {
    const student = await this.findOne(id);
    Object.assign(student, dto);
    return this.studentsRepository.save(student);
  }

  async remove(id: string) {
    const student = await this.findOne(id);
    return this.studentsRepository.remove(student);
  }
}
