import { Module, forwardRef } from '@nestjs/common';
import { InvoicesService } from './invoices.service';
import { InvoicesController } from './invoices.controller';
import { StockLevelModule } from 'src/stock-level/stock-level.module';
import { QcChecklistModule } from 'src/qc-checklist/qc-checklist.module';
import { CompaniesModule } from 'src/companies/companies.module';

@Module({
  imports: [
    StockLevelModule,
    forwardRef(() => QcChecklistModule),
    CompaniesModule,
  ],
  controllers: [InvoicesController],
  providers: [InvoicesService],
  exports: [InvoicesService],
})
export class InvoicesModule {}
