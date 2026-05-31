import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ReturnsService } from './returns.service';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { UserRequest } from 'src/users/entities/UserRequest.dto';
import { CreateReturnDto } from './dto/request/create-return.dto';
import { ProcessReturnDto } from './dto/request/process-return.dto';
import { RejectReturnDto } from './dto/request/reject-return.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import * as fs from 'fs';
import { extname } from 'path';
import { ApiBearerAuth, ApiConsumes, ApiResponse } from '@nestjs/swagger';
import {
  ReturnAnalyticsResponseDto,
  ReturnResponseDto,
  UploadPhotoResponseDto,
} from './dto/response/return-response.dto';
import { plainToInstance } from 'class-transformer';

const returnPhotoStorage = diskStorage({
  destination: (_req, _file, cb) => {
    const folder = './uploads/returns';
    if (!fs.existsSync(folder)) fs.mkdirSync(folder, { recursive: true });
    cb(null, folder);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `return-${uniqueSuffix}${extname(file.originalname)}`);
  },
});

@Controller('returns')
@ApiBearerAuth('access-token')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class ReturnsController {
  constructor(private readonly returnsService: ReturnsService) {}

  @Post('upload')
  @Roles(Role.RETAIL, Role.SUPERADMIN)
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ type: UploadPhotoResponseDto, status: 201 })
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: returnPhotoStorage,
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  uploadPhoto(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      return { photoUrl: null };
    }
    const photoUrl = `uploads/returns/${file.filename}`;
    return plainToInstance(UploadPhotoResponseDto, { photoUrl });
  }

  @Post()
  @Roles(Role.RETAIL, Role.SUPERADMIN)
  @ApiResponse({ type: ReturnResponseDto, status: 201 })
  create(
    @Body() dto: CreateReturnDto,
    @Req() req: Request & { user: UserRequest },
  ) {
    return this.returnsService.create(dto, req.user);
  }

  @Get()
  @Roles(Role.RETAIL, Role.AGENT, Role.DISTRIBUTOR, Role.FACTORY, Role.SUPERADMIN)
  @ApiResponse({ type: [ReturnResponseDto] })
  findAll(@Req() req: Request & { user: UserRequest }) {
    return this.returnsService.findAll(req.user);
  }

  @Get('analytics')
  @Roles(Role.FACTORY, Role.SUPERADMIN)
  @ApiResponse({ type: ReturnAnalyticsResponseDto })
  getAnalytics(@Req() req: Request & { user: UserRequest }) {
    return this.returnsService.getAnalytics(req.user);
  }

  @Patch(':id/process')
  @Roles(Role.AGENT, Role.DISTRIBUTOR, Role.FACTORY, Role.SUPERADMIN)
  @ApiResponse({ type: ReturnResponseDto })
  process(
    @Param('id') id: string,
    @Body() dto: ProcessReturnDto,
    @Req() req: Request & { user: UserRequest },
  ) {
    return this.returnsService.process(id, dto, req.user);
  }

  @Patch(':id/reject')
  @Roles(Role.AGENT, Role.DISTRIBUTOR, Role.FACTORY, Role.SUPERADMIN)
  @ApiResponse({ type: ReturnResponseDto })
  reject(
    @Param('id') id: string,
    @Body() dto: RejectReturnDto,
    @Req() req: Request & { user: UserRequest },
  ) {
    return this.returnsService.reject(id, dto, req.user);
  }
}
