import { DeleteObjectCommand, DeleteObjectCommandOutput, DeleteObjectsCommand, GetObjectCommand, ListObjectsV2Command, ListObjectsV2CommandOutput, ObjectCannedACL, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { BadRequestException, Injectable } from "@nestjs/common";
import { randomUUID } from "crypto";
import { StorageEnum } from "../enums";
import { Upload } from "@aws-sdk/lib-storage";
import { createReadStream } from "fs";


@Injectable()
export class S3Service {
  private s3Client : S3Client;
  constructor(){
    this.s3Client = new S3Client({
      region: process.env.AWS_REGION as string,
      credentials:{
        accessKeyId: process.env.AWS_ACCESS_KEY_ID as string,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY as string,
      }
    })
  }

 uploadFile =async({
  storageApproach = StorageEnum.memory,
  Bucket= process.env.AWS_BUCKET_NAME  ,
  ACL="private",
  path="general",
  file,
}:{
  storageApproach?: StorageEnum;
  Bucket?:string;
  ACL?: ObjectCannedACL;
  path?:string;
  file: Express.Multer.File;
}):Promise<string>=>{

  const command = new PutObjectCommand({
    Bucket,
    ACL,
    Key: `${process.env.APPLICATION_NAME}/${path}/${randomUUID()}_${
      file.originalname
    }`,
    Body: storageApproach === StorageEnum.memory?
     file.buffer: createReadStream(file.path),
    ContentType: file.mimetype,
  })
  await this.s3Client.send(command);
  if (!command?.input.Key) {
    throw new BadRequestException("fail to generate ")
  }
  return command.input.Key
}
uploadLargeFile =async({
  storageApproach = StorageEnum.disk,
  Bucket= process.env.AWS_BUCKET_NAME as string,
  ACL="private",
  path="general",
  file,
}:{
  storageApproach?: StorageEnum;
  Bucket?:string;
  ACL?: ObjectCannedACL;
  path?:string;
  file: Express.Multer.File;
}):Promise<string>=>{
 const upload = new Upload({
  client: await this.s3Client,
  params:{
    Bucket,
    ACL,
    Key: `${process.env.APPLICATION_NAME}/${path}/${randomUUID()}_${
      file.originalname
    }`,
    Body:
    storageApproach === StorageEnum.memory
    ? file.buffer
    :createReadStream(file.path),
    ContentType: file.mimetype
  
}
 })
 upload.on("httpUploadProgress",(progress)=>{
  console.log(`upload file progress is ::`, progress);
  
 })
const {Key}  =await upload.done()
if (!Key) {
  throw new BadRequestException("fail to generate upload key")
}
  return Key
}
 uploadFiles =async({
  storageApproach = StorageEnum.memory,
  Bucket= process.env.AWS_BUCKET_NAME as string,
  ACL="private",
  path="general",
  files,
  useLarge=false,
}:{
  storageApproach?: StorageEnum;
  Bucket?:string;
  ACL?: ObjectCannedACL;
  path?:string;
  files: Express.Multer.File[];
  useLarge?:boolean;
}):Promise<string[]>=>{
    let urls :string[] = [];
 if (useLarge) {
   urls= await Promise.all(files.map(file =>{
return this.uploadLargeFile({
  file,
  path,
  ACL,
  Bucket,
  storageApproach,
})
}))
 }else{
 urls= await Promise.all(files.map(file =>{
return this.uploadFile({
  file,
  path,
  ACL,
  Bucket,
  storageApproach,
})
}))
 }
 
 return urls
 
}

 createPresignedUploadLink = async({
 
  Bucket= process.env.AWS_BUCKET_NAME as string ,
  path="general",
  expiresIn=Number(process.env.AWS_PRE_SIGNED_URL_EXPIRES_IN_SECONDS),
  contentType,
  originalname,
  
}:{
 
  Bucket?:string;
  path?:string;
  expiresIn?:number;
  contentType:string;
  originalname:string;
   
}):Promise<{url:string, key:string}>=>{
const command = new PutObjectCommand({
Bucket,
  Key:`${process.env.APPLICATION_NAME}/${path}/${randomUUID()}_pre_${originalname}`,
    ContentType: contentType,

})
  const url = await getSignedUrl(await this.s3Client,command, {expiresIn})
   if (!command?.input?.Key || !url) {
    throw new BadRequestException("fail to create pre signed url ")
   }
  return {url, key: command.input.Key}
}
createGetPresignedUploadLink = async({
 
  Bucket= process.env.AWS_BUCKET_NAME as string ,
  Key,
 filename,
  expiresIn=120,
 download="false",
  
}:{
 
  Bucket?:string;
  Key: string;
 filename?: string | undefined;
 download?:"true" | "false" | undefined;
  expiresIn?:number;
   
   
}):Promise<string>=>{
const command = new GetObjectCommand({
Bucket,
  Key,
  ResponseContentDisposition: 
  download ==="true" ?
   `attachment; filename="${filename ||Key.split("/").pop()}"`
  :undefined
})
  const url = await getSignedUrl(await this.s3Client,command, {expiresIn})
   if (!url ) {
    throw new BadRequestException("fail to create pre signed url ")
   }
  return url
}
getFile = async({
  Bucket= process.env.AWS_BUCKET_NAME as string,
  Key,
}:{
  Bucket?: string;
  Key: string;

})=>{
const command = new GetObjectCommand({
  Bucket,
  Key:`${process.env.APPLICATION_NAME}/${Key}`,
})
return await this.s3Client.send(command)
}
 deleteFile = async({
  Bucket = process.env.AWS_BUCKET_Name as string,
  Key,
}:{
  Bucket?: string;
  Key: string,

}):Promise<DeleteObjectCommandOutput> =>{
  const command = new DeleteObjectCommand({
    Bucket,
    Key,
  });

  return await this.s3Client.send(command)
}
deleteFiles = async({
  Bucket = process.env.AWS_BUCKET_NAME as string,
  urls,
  Quiet= false,
}:{
  Bucket?: string;
  urls: string[];
  Quiet?: boolean | undefined;

}): Promise<DeleteObjectCommandOutput>=>{
 
  const command = new DeleteObjectsCommand({
    Bucket,
    Delete:{
      Objects: urls.map((url)=>{
        return {Key:url}
      }),
      Quiet,
    }
  })
  return await this.s3Client.send(command)
}
listDirectoryFiles = async({
  Bucket  = process.env.AWS_BUCKET_NAME as string,
  path,
}:{
  Bucket?: string;
  path: string;

}): Promise<ListObjectsV2CommandOutput>=>{
  const command = new ListObjectsV2Command({
    Bucket,
    Prefix: `${process.env.APPLICATION_NAME}/${path}`
  });
  return await this.s3Client.send(command)
}
deleteFolderByPrefix = async({
  Bucket  = process.env.AWS_BUCKET_NAME as string,
  path,
  Quiet= false,
}:{
  Bucket?: string;
  path: string;
  Quiet?: boolean | undefined;

}): Promise<DeleteObjectCommandOutput>=>{
  const fileList = await this.listDirectoryFiles({Bucket, path})
   
if (!fileList?.Contents?.length) {
  throw new BadRequestException("empty directory")
}
const urls: string[] = fileList.Contents.map((file)=>{
return  file.Key as string;
})
return await this.deleteFiles({urls})
 
}

}