import { PartialType } from '@nestjs/mapped-types';
import { CreateBrandDto } from './create-brand.dto';
import { IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString } from "class-validator";
import { Types } from "mongoose";
import { contaionField } from 'src/common';
import { Type } from 'class-transformer';

 @contaionField()
export class UpdateBrandDto extends PartialType(CreateBrandDto) {}


export class BrandParamsDto{
  @IsMongoId()
  brandId:Types.ObjectId
}
export class GetAllDto{
  @Type(()=> Number)
  @IsPositive()
  @IsNumber()
  @IsOptional()
  page:number;
    @IsPositive()
  @IsNumber()
    @IsOptional()
    @Type(()=> Number)
  size:number;
    @IsOptional()
    @IsString()
    @IsNotEmpty()
  search:string;
}