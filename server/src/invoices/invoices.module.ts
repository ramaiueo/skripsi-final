import { Module } from '@nestjs/common';
import { InvoicesService } from './invoices.service';
import { InvoicesController } from './invoices.controller';
import { StockLevelModule } from 'src/stock-level/stock-level.module';
import { QcChecklistModule } from 'src/qc-checklist/qc-checklist.module';

@Module({
  imports: [StockLevelModule, QcChecklistModule],
  controllers: [InvoicesController],
  providers: [InvoicesService],
  exports: [InvoicesService],
})
export class InvoicesModule {}
