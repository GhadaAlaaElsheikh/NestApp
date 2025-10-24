 import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { BrandRepository, CategoryDocument, CategoryRepository, Lean, UserDocument } from 'src/DB';
import { FolderEnum, S3Service } from 'src/common';
import { Types } from 'mongoose';
import { CreateCategoryDto } from './dto/create-category.dto';
import { GetAllDto, UpdateCategoryDto } from './dto/update-category.dto';
import { randomUUID } from 'crypto';

@Injectable()
export class CategoryService {
  constructor(
    private readonly brandRepository: BrandRepository,
    private readonly s3Service: S3Service,
    private readonly categoryRepository: CategoryRepository,
  ) {}

  async create(
    createCategoryDto: CreateCategoryDto,
    file: Express.Multer.File,
    user: UserDocument,
  ): Promise<CategoryDocument> {
    const { name } = createCategoryDto;

    const checkDuplicated = await this.categoryRepository.findOne({
      filter: { name, paranoId: false },
    });

    if (checkDuplicated) {
      throw new ConflictException(
        checkDuplicated.freezedAt ? 'Duplicated with archived Category' : 'Duplicated Category name',
      );
    }

    const brands: Types.ObjectId[] = [...new Set(createCategoryDto.brands || [])];
   
    if (
      brands && 
      (await this.brandRepository.find({ filter: { _id: { $in: brands } } })).length != brands.length
       ){
     
        throw new NotFoundException('some of mentioned brands are not exist');
      }
    

    const assetFolderId: string = randomUUID();
    const image: string = await this.s3Service.uploadFile({
      file,
      path: `${FolderEnum.Category}/${assetFolderId}`,
    });

    const [category] = await this.categoryRepository.create({
      data: [
        {
          ...createCategoryDto,
          image,
          assetFolderId,
          createdBy: user._id,
          brands:brands.map((brand)=>{
             return Types.ObjectId.createFromHexString(
               brand as unknown as string )
               }
              )}
            ] 
          })
     

    if (!category) {
      await this.s3Service.deleteFile({ Key: image });
      throw new BadRequestException('fail to create this Category');
    }

    return category;
  }

  async findAll(
    data: GetAllDto,
    archive: boolean = false,
  ): Promise<{
    docsCount?: number;
    limit?: number;
    pages?: number;
    currentPage?: number | undefined;
    result: CategoryDocument[] | Lean<CategoryDocument>[];
  }> {
    const { page, size, search } = data;
    const result = await this.categoryRepository.paginate({
      filter: {
        ...(search
          ? {
              $or: [{ name: { $regex: search, $options: 'i' } }],
            }
          : {}),
        ...(archive ? { paranoId: false, freezedAt: { $exists: true } } : {}),
      },
      page,
      size,
    });

    return result;
  }

  async findOne(CategoryId: Types.ObjectId, archive: boolean = false): Promise<CategoryDocument | Lean<CategoryDocument>> {
    const category = await this.categoryRepository.findOne({
      filter: {
        _id: CategoryId,
        ...(archive ? { paranoId: false, freezedAt: { $exists: true } } : {}),
      },
    });

    if (!category) {
      throw new NotFoundException('fail to find matching Category instance');
    }

    return category;
  }
  
}