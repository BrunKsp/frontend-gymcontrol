import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Monthly } from './entities/monthly.entity';
import { MonthliesController } from './monthlies.controller';
import { MonthliesService } from './monthlies.service';
import { MonthliesRepository } from './repositories/monthlies.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Monthly])],
  controllers: [MonthliesController],
  providers: [MonthliesService, MonthliesRepository],
  exports: [MonthliesService],
})
export class MonthliesModule {}
