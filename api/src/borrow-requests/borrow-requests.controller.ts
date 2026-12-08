import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { BorrowStatus } from '@prisma/client';
import { BorrowRequestsService } from './borrow-requests.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';

@Controller('borrow-requests')
@UseGuards(AuthGuard('jwt'))
export class BorrowRequestsController {
  constructor(private readonly service: BorrowRequestsService) {}

  @Post()
  create(@Req() req: any, @Body() dto: CreateBorrowRequestDto) {
    return this.service.create(Number(req.user.id), dto);
  }

  @Get()
  list(@Req() req: any) {
    this.ensureLibrarian(req.user);
    return this.service.findAll();
  }

  @Patch(':id/status')
  updateStatus(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
    @Body('status') status: BorrowStatus,
  ) {
    this.ensureLibrarian(req.user);
    return this.service.updateStatus(id, status);
  }

  private ensureLibrarian(user: { role?: string }) {
    if (user.role !== 'LIBRARIAN') {
      throw new ForbiddenException('Librarian access required.');
    }
  }
}
