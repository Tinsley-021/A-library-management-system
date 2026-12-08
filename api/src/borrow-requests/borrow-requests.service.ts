import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { calculateFine } from './fine-calculator';

@Injectable()
export class BorrowRequestsService {
  private readonly fineRatePerDay = 1;

  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const uniqueBookIds = [...new Set(dto.bookIds)];

    const books = await this.prisma.book.findMany({
      where: { id: { in: uniqueBookIds } },
      select: { id: true },
    });

    if (books.length !== uniqueBookIds.length) {
      throw new NotFoundException('One or more books were not found.');
    }

    return this.prisma.$transaction(
      uniqueBookIds.map((bookId) =>
        this.prisma.borrowRequest.create({
          data: { userId, bookId },
          include: { book: true },
        }),
      ),
    );
  }

  listAll() {
    return this.prisma.borrowRequest.findMany({
      include: { user: true, book: true },
      orderBy: { requestedAt: 'desc' },
    });
  }

  async updateStatus(id: number, status: BorrowStatus) {
    const request = await this.prisma.borrowRequest.findUnique({ where: { id } });
    if (!request) throw new NotFoundException('Borrow request not found.');

    const returnedAt = status === BorrowStatus.RETURNED ? new Date() : undefined;
    const fineAmount =
      status === BorrowStatus.RETURNED && request.dueDate
        ? calculateFine(request.dueDate, returnedAt!, this.fineRatePerDay)
        : undefined;

    return this.prisma.borrowRequest.update({
      where: { id },
      data: {
        status,
        ...(returnedAt ? { returnedAt } : {}),
        ...(fineAmount !== undefined ? { fineAmount } : {}),
      },
      include: { user: true, book: true },
    });
  }
}
