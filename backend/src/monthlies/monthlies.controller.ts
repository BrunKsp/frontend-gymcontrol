import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { MonthliesService } from './monthlies.service';
import { CreateMonthlyDto } from './dto/create-monthly.dto';
import { UpdateMonthlyDto } from './dto/update-monthly.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('monthlies')
export class MonthliesController {
  constructor(private readonly monthliesService: MonthliesService) {}

  @Get()
  findAll() {
    return this.monthliesService.findAll();
  }

  @Get('student/:studentId')
  findByStudent(@Param('studentId') studentId: string) {
    return this.monthliesService.findByStudent(studentId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.monthliesService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateMonthlyDto) {
    return this.monthliesService.create(dto);
  }

  @Patch(':id/pay')
  markAsPaid(@Param('id') id: string) {
    return this.monthliesService.markAsPaid(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateMonthlyDto) {
    return this.monthliesService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.monthliesService.remove(id);
  }
}
