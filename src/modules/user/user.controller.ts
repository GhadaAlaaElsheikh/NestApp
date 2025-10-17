import { Controller, Get, Headers, Post, Req, SetMetadata, UseGuards, UseInterceptors } from "@nestjs/common";
import { UserService } from "./user.service";
import{ RoleEnum, Token, TokenEnum, User, type IAuthRequest, type IUser } from "src/common";
import { AuthenticationGuard } from "src/common/guards/authentication/authentication.guard";
import { AuthorizationGuard } from "src/common/guards/authorization/authorization.guard";
import { roleName } from "src/common/decorators/role.decorator";
import { Auth } from "src/common/decorators/auth.decorator";
import type { UserDocument } from "src/DB";
import { preferredLanguageInterceptor } from "src/common/interceptors";
import { delay, Observable, of } from "rxjs";
 

 
   
@Controller('user')
export class UserController{
  constructor(private readonly userService:UserService){}
 
  @UseInterceptors(preferredLanguageInterceptor)
  @Auth([RoleEnum.admin, RoleEnum.user])
  @Get()
  profile(
    @Headers() header:any,
    @User() user:UserDocument
  ): Observable<any>{
    return of([{message:"done"}]).pipe(delay(200))
  }

@Post()
profile32():{message:string} {
  return {message:"done"}
}
 @Get('/list')
 profile2():{message:string} {
  return {message:"done"}
 }
}