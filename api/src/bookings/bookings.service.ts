import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    const startTime = new Date(dto.startTime);
    const endTime = new Date(dto.endTime);

    if (
      Number.isNaN(startTime.getTime()) ||
      Number.isNaN(endTime.getTime()) ||
      startTime >= endTime
    ) {
      throw new BadRequestException('endTime must be after startTime.');
    }

    const space = await this.prisma.space.findUnique({
      where: { id: dto.spaceId },
      select: { id: true },
    });
    if (!space) throw new NotFoundException('Space not found.');

    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        status: BookingStatus.CONFIRMED,
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
    });

    if (conflict) {
      throw new ConflictException('This space is already booked for that time.');
    }

    return this.prisma.booking.create({
      data: { userId, spaceId: dto.spaceId, startTime, endTime },
      include: { space: true },
    });
  }

  listAll() {
    return this.prisma.booking.findMany({
      include: { user: true, space: true },
      orderBy: { startTime: 'asc' },
    });
  }
}
