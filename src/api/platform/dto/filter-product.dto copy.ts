import { IsOptional } from 'class-validator';
import { FilterDto } from 'src/common/dto/filter.dto';

export class FilterProductDto extends FilterDto {
  @IsOptional()
  partner_id?: string;

  @IsOptional()
  product?: string;
}
