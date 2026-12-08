import { Type } from 'class-transformer';
import {
  IsDate,
  IsInt,
  IsPositive,
} from 'class-validator';

export class CreateBookingDto {
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  spaceId!: number;

  @Type(() => Date)
  @IsDate()
  startTime!: Date;

  @Type(() => Date)
  @IsDate()
  endTime!: Date;
}
