import { IsUUID, IsNumber, IsDateString, IsString, IsOptional, IsIn, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateMonthlyDto {
  @IsUUID()
  studentId: string;

  @IsUUID()
  planId: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  amount: number;

  @IsDateString()
  dueDate: string;

  @IsOptional()
  @IsDateString()
  paidDate?: string;

  @IsOptional()
  @IsIn(['pending', 'paid', 'overdue'])
  status?: 'pending' | 'paid' | 'overdue';

  @IsString()
  month: string;
}
