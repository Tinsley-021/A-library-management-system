import { ArrayMinSize, IsArray, IsInt } from 'class-validator';

export class CreateBorrowRequestDto {
  @IsArray()
  @ArrayMinSize(1)
  @IsInt({ each: true })
  bookIds!: number[];
}
