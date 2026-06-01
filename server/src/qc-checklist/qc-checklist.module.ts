import { Module } from '@nestjs/common';
import { QcChecklistController } from './qc-checklist.controller';
import { QcChecklistService } from './qc-checklist.service';

@Module({
  controllers: [QcChecklistController],
  providers: [QcChecklistService],
  exports: [QcChecklistService],
})
export class QcChecklistModule {}
