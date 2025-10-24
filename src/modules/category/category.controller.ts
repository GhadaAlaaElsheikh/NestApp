import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, UploadedFile, ParseFilePipe, Query, UsePipes, ValidationPipe } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { CategoryParamsDto, UpdateCategoryDto } from './dto/update-category.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { cloudFileUpload, fileValidation } from 'src/common/utils/multer';
import { Auth, IResponse, successResponse, User } from 'src/common';
import { endPoint } from './category.authorization';
import type{ UserDocument } from 'src/DB';
import { CategoryResponse } from './entities/category.entity';
 @UsePipes(new ValidationPipe({whitelist:true, forbidNonWhitelisted:true}))
@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}
 @UseInterceptors(
   FileInterceptor(
     'attachment',
     cloudFileUpload({
       validation: fileValidation.image,
 
     }),
   ),
 )
 @Auth(endPoint.create)
   @Post()
 async  create(
     @User() user:UserDocument,
     @Body() creatCategoryDto: CreateCategoryDto,
     @UploadedFile(ParseFilePipe) file:Express.Multer.File
   ):Promise<IResponse<CategoryResponse>> {
     const category = await this.categoryService.create(creatCategoryDto,file, user)
     return successResponse <CategoryResponse>({status:201,data:{category}});
   }
 
   @Get()
 async  findAll(
   @Query() query: CategoryParamsDto
 ) :Promise<IResponse<CategoryResponse>>{
  const result= await this.categoryService.findAll(query);
   return successResponse<CategoryResponse>({data:{result}})
 }
 @Auth(endPoint.create)
   @Get('/archive')
 async  findAllArchive(
   @Query() query:
 ) :Promise<IResponse<CategoryResponse>>{
  const result= await this.categoryService.findAll(query, true);
   return successResponse<CategoryResponse>({data:{result}})
 }
 @Get(':categoryId')
 async findOne(
   @Param() params :CategoryParamsDto
 ){
   const category = await this.categoryService.findOne(params.categoryId)
   return successResponse <CategoryResponse>({data: {category}})
 }
 @Auth(endPoint.create)
  @Get(':categoryId/archive')
 async findOneArchive(
   @Param() params: CategoryParamsDto
 ){
   const category = await this.categoryService.findOne(params.categoryId, true)
   return successResponse <CategoryResponse>({data: {category}})
 }
 @Auth(endPoint.create)
   @Patch(':categoryId')
 async  update(
     @Param() params: CategoryParamsDto,
      @Body()   UpdateCategoryDto:UpdateCategoryDto,
      @User() user:UserDocument,
     ) :Promise<IResponse <CategoryResponse>>{
 
      
     const category= await this.categoryService.update(params.categoryId, updat.CategoryDto, user);
     return successResponse <CategoryResponse>({data: {category}})
   }
   
}
