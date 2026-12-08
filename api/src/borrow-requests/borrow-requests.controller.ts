import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { Request } from 'express';
import { BorrowRequestsService } from './borrow-requests.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

type AuthenticatedRequest = Request & { user: { id: number } };

@Controller('borrow-requests')
@UseGuards(JwtAuthGuard)
export class BorrowRequestsController {
  constructor(private readonly service: BorrowRequestsService) {}

  @Post()
  create(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateBorrowRequestDto,
  ) {
    return this.service.create(request.user.id, dto);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles('librarian')
  listAll() {
    return this.service.listAll();
  }

  @Patch(':id/status')
  @UseGuards(RolesGuard)
  @Roles('librarian')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body('status') status: BorrowStatus,
  ) {
    return this.service.updateStatus(id, status);
  }
}
