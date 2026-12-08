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
    const space = await this.prisma.space.findUnique({
      where: { id: dto.spaceId },
    });
    if (!space) throw new NotFoundException('Space not found.');

    const datePart = dto.date.slice(0, 10);
    const startTime = new Date(`${datePart}T${dto.startTime}:00`);
    const endTime = new Date(`${datePart}T${dto.endTime}:00`);

    if (endTime <= startTime) {
      throw new BadRequestException('End time must be after start time.');
    }

    const dayStart = new Date(`${datePart}T00:00:00`);
    const dayEnd = new Date(dayStart);
    dayEnd.setDate(dayEnd.getDate() + 1);

    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] },
        date: { gte: dayStart, lt: dayEnd },
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
    });

    if (conflict) {
      throw new ConflictException('This space is already booked for that time.');
    }

    return this.prisma.booking.create({
      data: {
        userId,
        spaceId: dto.spaceId,
        date: dayStart,
        startTime,
        endTime,
      },
    });
  }

  findAll() {
    return this.prisma.booking.findMany({
      include: { user: true, space: true },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });
  }
}
