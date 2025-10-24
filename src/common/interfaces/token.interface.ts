import { Request } from "express";
import { JwtPayload } from "jsonwebtoken";
import { UserDocument } from "src/DB";
import { TokenEnum } from "../enums";
import { Types } from "mongoose";
import { IUser } from "./user.interface";


export interface IToken{
  id?: Types.ObjectId;
    
    jti:string
 
    expiredAt:Date;
   
    createdBy:Types.ObjectId | IUser;
  
}
export interface ICredentials  {
  user: UserDocument;
  decoded: JwtPayload;
} 
export interface IAuthRequest extends Request{
  credentials:ICredentials;
  tokenType?: TokenEnum;
}