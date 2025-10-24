import { Types } from "mongoose";
import { OtpEnum } from "../enums";
import { IUser } from "./user.interface";
import { IBrand } from "./brand.interface";


export interface ICategory{
  _id?: Types.ObjectId;
 
  name:string;
  description?: string;
  image:string;
  slug:string
  assetFolderId:string
  brands?: Types.ObjectId[] | IBrand[];

  createdBy: Types.ObjectId | IUser;
   updatedBy?: Types.ObjectId | IUser;

  createdAt?: Date;
  updatedAt?: Date;

  freezedAt?: Date;
  restoredAt?:Date;
}