import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateBrandDto } from './dto/create-brand.dto';
import { BrandDocument, BrandRepository, Lean, UserDocument } from 'src/DB';
import { FolderEnum, S3Service } from 'src/common';
import { Types } from 'mongoose';
import { GetAllDto, UpdateBrandDto } from './dto/update-brand.dto';
import { GetAllResponse } from './entities/brand.entity';
 
@Injectable()
export class BrandService {
  constructor(
    private readonly s3Service:S3Service,
    private readonly brandRepository:BrandRepository){}
async  create(
  createBrandDto: CreateBrandDto,
   file:Express.Multer.File,
    user:UserDocument):Promise<BrandDocument> {
      const {name, solgan} = createBrandDto;
      const checkDublicated = await this.brandRepository.findOne({
        filter:{name, paranoId:false}
      })
      if (checkDublicated) {
        throw new ConflictException(
          checkDublicated.freezedAt?
        'Dublicated with archived brand'
          :'Dublicated brand name'
        )
      }
      const image: string = await this.s3Service.uploadFile({
        file,
        path:'Brand',
      })
      const [brand] = await this.brandRepository.create({
        data:[{name,solgan,image,createdBy:user._id}]
      })
      if (!brand) {
        await this.s3Service.deleteFile({Key:image})
        throw new BadRequestException("fail to create this brand")
      }
    return brand;
  }

async  findAll(
  data: GetAllDto,
   archive:boolean = false
  ) :Promise<{
    docsCount?:number,
    limit?:number,
    pages?:number,
    currentPage?:number |undefined,
    result: BrandDocument[] | Lean<BrandDocument> []
  }>{
  const {page, size, search}  = data;
  const result = await this.brandRepository.paginate({
    filter:{
      ...(search
        ?{
          $or:[
            {name:{$regex:search, $options:'i'}},
            {name:{$regex:search, $options:'i'}},
            {name:{$regex:search, $options:'i'}},
          ]
        }:{}
      ),
      ...(archive? {paranoId:false, freezedAt:{$exists:true}}:{})
    },

    page,
    size,
  })
    return result;
  }

 async  findOne(
  brandId:Types.ObjectId,
   archive:boolean = false
  ) :Promise< BrandDocument| Lean<BrandDocument>>{
 
  const brand = await this.brandRepository.findOne({
    filter:{
   _id: brandId,
      ...(archive? {paranoId:false, freezedAt:{$exists:true}}:{})
    },
  })
  if (!brand) {
    throw new NotFoundException("fail to find matching brand instance")
  }
    return brand;
  }

async  update(
  brandId: Types.ObjectId, 
  updateBrandDto: UpdateBrandDto,
   user:UserDocument)
   :Promise<BrandDocument | Lean<BrandDocument>> {
  if (
    updateBrandDto.name &&
    (await this.brandRepository.findOne({
      filter:{name:updateBrandDto.name}
    }))
  ) {
    throw new ConflictException("Dublicated brand name")
  }
  const brand = await this.brandRepository.findOneAndUpdate({
    filter:{_id:brandId},
    update:{
  ...updateBrandDto,
  updatedBy: user._id
    }
  })
  if (!brand) {
    throw new NotFoundException("fail to find matching instance")
  }
    return  brand;
  }
async  updateAttachment(
  brandId: Types.ObjectId, 
  file: Express.Multer.File,
   user:UserDocument)
   :Promise<BrandDocument | Lean<BrandDocument>> {
 const image = await this.s3Service.uploadFile({file, path:FolderEnum.Brand})
  const brand = await this.brandRepository.findOneAndUpdate({
    filter:{_id:brandId},
    update:{
  image,
  updatedBy: user._id
    },
    options:{
      new: false,
    }
  })
  if (!brand) {
    await this.s3Service.deleteFile({Key:image})
    throw new NotFoundException("fail to find matching instance")
  }
  await this.s3Service.deleteFile({Key:brand.image})
    brand.image = image
  return  brand;
  }
  async  freeze(
  brandId: Types.ObjectId, 
 
   user:UserDocument,
  )
   :Promise<string> {
 
  const brand = await this.brandRepository.findOneAndUpdate({
    filter:{_id:brandId},
    update:{
  freezedAt: new Date(),
  $unset:{restoredAt:true},
  updatedBy: user._id
    },
    options:{
      new: false,
    }
  })
  if (!brand) {
   
    throw new NotFoundException("fail to find matching instance")
  }
 
  return  "done";
  }
    async  remove(
  brandId: Types.ObjectId, 
 
   user:UserDocument,
  )
   :Promise<string> {
 
  const brand = await this.brandRepository.findOneAndDelete({
    filter:{_id:brandId, paranoId: false, freezedAt:{$exists:true}},
 
  })
  if (!brand) {
   
    throw new NotFoundException("fail to find matching instance")
  }
 await this.s3Service.deleteFile({Key: brand.image})
  return  "done";
  }
    async  restore(
  brandId: Types.ObjectId, 
 
   user:UserDocument,
  )
   :Promise<BrandDocument | Lean<BrandDocument>> {
 
  const brand = await this.brandRepository.findOneAndUpdate({
    filter:{_id:brandId, paranoId:false, freezedAt:{$exists:true}},
    update:{
  restoredAt: new Date(),
  $unset:{freezedAt:true},
  updatedBy: user._id
    },
    options:{
      new: false,
    }
  })
  if (!brand) {
   
    throw new NotFoundException("fail to find matching instance")
  }
 
  return  brand;
  }
 
}
