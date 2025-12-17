import { IsOptional } from 'class-validator';
import { FilterDto } from 'src/common/dto/filter.dto';

export class GoodsFilterDto extends FilterDto {
  @IsOptional()
  search?: string;

  @IsOptional()
  product?: string;
}
