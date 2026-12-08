import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Controller('bookings')
@UseGuards(AuthGuard('jwt'))
export class BookingsController {
  constructor(private readonly service: BookingsService) {}

  @Post()
  create(@Req() req: any, @Body() dto: CreateBookingDto) {
    return this.service.create(Number(req.user.id), dto);
  }

  @Get()
  list(@Req() req: any) {
    if (req.user.role !== 'LIBRARIAN') {
      throw new ForbiddenException('Librarian access required.');
    }
    return this.service.findAll();
  }
}
