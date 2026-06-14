import { PartialType } from '@nestjs/mapped-types';
import { CreateMonthlyDto } from './create-monthly.dto';

export class UpdateMonthlyDto extends PartialType(CreateMonthlyDto) {}
