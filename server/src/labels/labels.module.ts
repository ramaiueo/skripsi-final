import { Module } from '@nestjs/common';
import { LabelsService } from './labels.service';
import { LabelsController } from './labels.controller';
import { StockLevelModule } from 'src/stock-level/stock-level.module';

@Module({
  imports: [StockLevelModule],
  controllers: [LabelsController],
  providers: [LabelsService],
})
export class LabelsModule {}
