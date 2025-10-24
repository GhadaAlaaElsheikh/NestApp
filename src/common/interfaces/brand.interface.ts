import { Types } from "mongoose";
import { OtpEnum } from "../enums";
import { IUser } from "./user.interface";


export interface IBrand{
  _id?: Types.ObjectId;
 
  name:string;
  solgan: string;
  image:string;
  slug:string

  createdBy: Types.ObjectId | IUser;
   updatedBy?: Types.ObjectId | IUser;

  createdAt?: Date;
  updatedAt?: Date;

  freezedAt?: Date;
  restoredAt?:Date;
}