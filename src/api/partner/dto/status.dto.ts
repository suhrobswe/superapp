import { IsEnum, IsOptional } from 'class-validator';
import { FilterDto } from 'src/common/dto/filter.dto';
import { StatusPartner } from 'src/common/enum';

export class FilterStatusDto extends FilterDto {
  @IsOptional()
  @IsEnum(StatusPartner)
  status?: StatusPartner;
}
