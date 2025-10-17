import { BadRequestException, Injectable, NestMiddleware } from "@nestjs/common";
import { NextFunction, Request } from "express";
import { TokenService } from "../services/token.service";
import { TokenEnum } from "../enums";
 
export const PreAuth =(tokenType:TokenEnum=TokenEnum.access)=>{
 return async(req:Request, res:Response, next:NextFunction)=>{
   if (!(req.headers.authorization?.split(' ')?.length ==2)) {
    throw new BadRequestException("missing authorization key")
   }
      next()
      
    }
  
}