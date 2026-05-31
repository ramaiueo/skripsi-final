import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { UserRequest } from 'src/users/entities/UserRequest.dto';
import { SetMinimumStockDto } from './dto/request/set-minimum.dto';
import {
  GetAllStockLevelResponseDto,
  GetStockHistoryResponseDto,
  StockLevelItemDto,
  SyncStockFromLabelsResponseDto,
} from './dto/response/stock-level-response.dto';
import { StockLevelService } from './stock-level.service';

@ApiTags('stock-level')
@Controller('stock-level')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles(
  Role.FACTORY,
  Role.DISTRIBUTOR,
  Role.AGENT,
  Role.RETAIL,
  Role.SUPERADMIN,
)
export class StockLevelController {
  constructor(private readonly stockLevelService: StockLevelService) {}

  @Get()
  @ApiQuery({ name: 'productId', required: false, type: Number })
  @ApiResponse({ type: GetAllStockLevelResponseDto })
  findAll(
    @Req() req: { user: UserRequest },
    @Query('productId') productId?: string,
  ) {
    return this.stockLevelService.findAll(
      req.user,
      productId ? Number(productId) : undefined,
    );
  }

  @Patch('set-minimum')
  @ApiResponse({ type: StockLevelItemDto })
  setMinimum(
    @Body() dto: SetMinimumStockDto,
    @Req() req: { user: UserRequest },
  ) {
    return this.stockLevelService.setMinimum(dto, req.user);
  }

  @Post('sync-from-labels')
  @ApiResponse({ type: SyncStockFromLabelsResponseDto })
  syncFromLabels(@Req() req: { user: UserRequest }) {
    return this.stockLevelService.syncFromLabels(req.user);
  }

  @Get(':companyId/history')
  @ApiQuery({ name: 'productId', required: false, type: Number })
  @ApiResponse({ type: GetStockHistoryResponseDto })
  findHistory(
    @Param('companyId') companyId: string,
    @Req() req: { user: UserRequest },
    @Query('productId') productId?: string,
  ) {
    return this.stockLevelService.findHistoryByCompany(
      companyId,
      req.user,
      productId ? Number(productId) : undefined,
    );
  }

  @Get(':companyId')
  @ApiQuery({ name: 'productId', required: false, type: Number })
  @ApiResponse({ type: GetAllStockLevelResponseDto })
  findByCompany(
    @Param('companyId') companyId: string,
    @Req() req: { user: UserRequest },
    @Query('productId') productId?: string,
  ) {
    return this.stockLevelService.findByCompany(
      companyId,
      req.user,
      productId ? Number(productId) : undefined,
    );
  }
}
