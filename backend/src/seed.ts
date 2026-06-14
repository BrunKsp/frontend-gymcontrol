import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './auth/entities/user.entity';
import { Plan } from './plans/entities/plan.entity';
import { Student } from './students/entities/student.entity';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const userRepo = app.get<Repository<User>>(getRepositoryToken(User));
  const planRepo = app.get<Repository<Plan>>(getRepositoryToken(Plan));
  const studentRepo = app.get<Repository<Student>>(getRepositoryToken(Student));

  // Admin user
  const existingAdmin = await userRepo.findOne({ where: { email: 'admin@gymcontrol.com' } });
  if (!existingAdmin) {
    const hashed = await bcrypt.hash('admin123', 10);
    await userRepo.save(userRepo.create({ name: 'Administrador', email: 'admin@gymcontrol.com', password: hashed, role: 'admin' }));
    console.log('✅ Admin criado: admin@gymcontrol.com / admin123');
  }

  // Plans
  const plansCount = await planRepo.count();
  if (plansCount === 0) {
    const plans = await planRepo.save([
      planRepo.create({ name: 'Básico', price: 89.90, durationMonths: 1, daysPerWeek: 3, description: 'Ideal para quem está começando', features: ['3 dias por semana', 'Acesso à musculação', 'Horário livre', 'Avaliação inicial'] }),
      planRepo.create({ name: 'Standard', price: 129.90, durationMonths: 3, daysPerWeek: 4, description: 'O mais popular da academia', features: ['4 dias por semana', 'Acesso completo', 'Aulas em grupo', 'Avaliação mensal', 'Personal 2x/semana'] }),
      planRepo.create({ name: 'Premium', price: 199.90, durationMonths: 6, daysPerWeek: 6, description: 'Para resultados máximos', features: ['6 dias por semana', 'Acesso completo', 'Aulas ilimitadas', 'Personal diário', 'Nutricionista', 'Suplemento mensal'] }),
      planRepo.create({ name: 'Anual', price: 159.90, durationMonths: 12, daysPerWeek: 5, description: 'Melhor custo-benefício', features: ['5 dias por semana', 'Acesso completo', 'Aulas em grupo', 'Avaliação trimestral', 'Personal 1x/semana'] }),
    ]);
    console.log('✅ Planos criados:', plans.length);

    // Students
    const studentsCount = await studentRepo.count();
    if (studentsCount === 0) {
      await studentRepo.save([
        studentRepo.create({ name: 'Ana Silva', email: 'ana@email.com', phone: '(11) 99999-0001', planId: plans[1].id, status: 'active', enrollmentDate: '2024-01-15', birthDate: '1995-03-20' }),
        studentRepo.create({ name: 'Bruno Costa', email: 'bruno@email.com', phone: '(11) 99999-0002', planId: plans[2].id, status: 'active', enrollmentDate: '2024-02-01', birthDate: '1990-07-14' }),
        studentRepo.create({ name: 'Carla Mendes', email: 'carla@email.com', phone: '(11) 99999-0003', planId: plans[0].id, status: 'active', enrollmentDate: '2024-03-10', birthDate: '2001-11-05' }),
        studentRepo.create({ name: 'Diego Ferreira', email: 'diego@email.com', phone: '(11) 99999-0004', planId: plans[1].id, status: 'inactive', enrollmentDate: '2023-11-20', birthDate: '1988-05-22' }),
        studentRepo.create({ name: 'Elena Santos', email: 'elena@email.com', phone: '(11) 99999-0005', planId: plans[3].id, status: 'active', enrollmentDate: '2024-01-05', birthDate: '1997-09-30' }),
      ]);
      console.log('✅ Alunos criados');
    }
  }

  await app.close();
  console.log('🎉 Seed concluído!');
}

seed().catch((err) => {
  console.error('Seed falhou:', err);
  process.exit(1);
});
