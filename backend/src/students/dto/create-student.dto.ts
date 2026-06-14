import { IsEmail, IsString, IsDateString, IsOptional, IsIn, IsUUID } from 'class-validator';

export class CreateStudentDto {
  @IsString()
  name: string;

  @IsEmail({}, { message: 'Email inválido' })
  email: string;

  @IsString()
  phone: string;

  @IsUUID()
  planId: string;

  @IsOptional()
  @IsIn(['active', 'inactive', 'suspended'])
  status?: 'active' | 'inactive' | 'suspended';

  @IsDateString()
  enrollmentDate: string;

  @IsDateString()
  birthDate: string;

  @IsOptional()
  @IsString()
  photo?: string;
}
