import {
  BadRequestException,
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

  create(userId: number, dto: CreateBorrowRequestDto) {
    return this.prisma.borrowRequest.create({
      data: {
        userId,
        items: dto.books,
      },
    });
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({
      include: { user: true },
      orderBy: { requestedAt: 'desc' },
    });
  }

  async updateStatus(id: number, status: BorrowStatus) {
    if (!Object.values(BorrowStatus).includes(status)) {
      throw new BadRequestException('Invalid borrow request status.');
    }

    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });
    if (!request) throw new NotFoundException('Borrow request not found.');

    const data: {
      status: BorrowStatus;
      dueDate?: Date;
      returnedAt?: Date;
      fineAmount?: number;
    } = { status };

    if (status === BorrowStatus.APPROVED || status === BorrowStatus.BORROWED) {
      data.dueDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    }

    if (status === BorrowStatus.RETURNED) {
      const returnedAt = new Date();
      data.returnedAt = returnedAt;
      data.fineAmount = request.dueDate
        ? calculateFine(request.dueDate, returnedAt, this.fineRatePerDay)
        : 0;
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data,
    });
  }
}
