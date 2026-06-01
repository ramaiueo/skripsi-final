import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { UserRequest } from 'src/users/entities/UserRequest.dto';
import { CreateQcChecklistDto } from './dto/request/create-qc-checklist.dto';
import {
  QcChecklistResponseDto,
  QcPendingInvoiceDto,
} from './dto/response/qc-checklist-response.dto';
import { QcChecklistService } from './qc-checklist.service';

@Controller('qc-checklist')
@ApiBearerAuth('access-token')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class QcChecklistController {
  constructor(private readonly qcChecklistService: QcChecklistService) {}

  @Post()
  @Roles(Role.FACTORY, Role.SUPERADMIN)
  @ApiResponse({ type: QcChecklistResponseDto, status: 201 })
  create(
    @Body() dto: CreateQcChecklistDto,
    @Req() req: Request & { user: UserRequest },
  ) {
    return this.qcChecklistService.create(dto, req.user);
  }

  @Get()
  @Roles(Role.FACTORY, Role.SUPERADMIN)
  @ApiResponse({ type: [QcChecklistResponseDto] })
  findAll(@Req() req: Request & { user: UserRequest }) {
    return this.qcChecklistService.findAll(req.user);
  }

  @Get('pending')
  @Roles(Role.FACTORY, Role.SUPERADMIN)
  @ApiResponse({ type: [QcPendingInvoiceDto] })
  findPending(@Req() req: Request & { user: UserRequest }) {
    return this.qcChecklistService.findPending(req.user);
  }

  @Get('invoice/:invoiceId')
  @Roles(Role.FACTORY, Role.SUPERADMIN)
  @ApiResponse({ type: QcChecklistResponseDto })
  findByInvoice(
    @Param('invoiceId') invoiceId: string,
    @Req() req: Request & { user: UserRequest },
  ) {
    return this.qcChecklistService.findByInvoiceId(invoiceId, req.user);
  }
}
