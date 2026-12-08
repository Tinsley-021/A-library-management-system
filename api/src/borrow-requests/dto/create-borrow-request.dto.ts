import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  Min,
  ValidateNested,
} from 'class-validator';

class BorrowRequestBookDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  bookId!: number;
}

export class CreateBorrowRequestDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => BorrowRequestBookDto)
  books!: BorrowRequestBookDto[];
}
