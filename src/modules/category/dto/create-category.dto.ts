import { IsOptional, IsString, MaxLength, MinLength, Validate } from "class-validator";
import { Types } from "mongoose";
import { IBrand, ICategory, MongoDbId, MongoDbIds } from "src/common";

export class CreateCategoryDto implements Partial<ICategory> {
    @MaxLength(25)
    @MinLength(2)
    @IsString()
    name: string;
  
   
        @MaxLength(1000)
    @MinLength(2)
    @IsString()
    @ IsOptional()
    description:string;
    
@Validate(MongoDbIds)
  @ IsOptional()
    brands?: Types.ObjectId[]
}
