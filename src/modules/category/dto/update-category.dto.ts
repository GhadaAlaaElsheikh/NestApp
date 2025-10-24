 
import { CreateCategoryDto } from './create-category.dto';
 
import { IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Validate, validate } from "class-validator";
import { Types } from "mongoose";
import {   MongoDbIds } from 'src/common';
import { Type } from 'class-transformer';
import { PartialType } from '@nestjs/mapped-types';

 
export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {
  @Validate(MongoDbIds)
  @IsOptional()
  removeBrands :Types.ObjectId[]
}


export class CategoryParamsDto{
  @IsMongoId()
  categoryId:Types.ObjectId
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