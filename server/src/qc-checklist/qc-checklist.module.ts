import { Module, forwardRef } from '@nestjs/common';
import { QcChecklistController } from './qc-checklist.controller';
import { QcChecklistService } from './qc-checklist.service';
import { InvoicesModule } from 'src/invoices/invoices.module';

@Module({
  imports: [forwardRef(() => InvoicesModule)],
  controllers: [QcChecklistController],
  providers: [QcChecklistService],
  exports: [QcChecklistService],
})
export class QcChecklistModule {}
