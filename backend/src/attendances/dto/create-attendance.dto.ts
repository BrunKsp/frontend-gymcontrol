import { IsUUID, IsDateString, IsString, IsOptional, Matches } from 'class-validator';

export class CreateAttendanceDto {
  @IsUUID()
  studentId: string;

  @IsDateString()
  date: string;

  @IsString()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, { message: 'checkIn deve estar no formato HH:MM' })
  checkIn: string;

  @IsOptional()
  @IsString()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, { message: 'checkOut deve estar no formato HH:MM' })
  checkOut?: string;
}
