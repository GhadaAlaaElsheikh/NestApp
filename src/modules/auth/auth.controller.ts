import {  
  Body,
  Controller,
    
       HttpCode,
   
       HttpStatus,
       Patch,
       Post,
     
       } from "@nestjs/common";
  
import { AuthenticationService } from "./auth.service";
import { ConfirmEmailDto, LoginBodyDto, ResendConfirmEmailDto, SignupBodyDto } from "./dto/auth.dto";
import { IResponse, LoginCredentialsRespone, successResponse } from "src/common";
import { LoginResponse } from "./entities/auth.entity";
 
  
@Controller("auth")
export class AuthenticationController{
constructor(private readonly authenticationService:AuthenticationService){}
 
@Post('signup')
async signup(
  @Body()
   body:SignupBodyDto,
  ):Promise<IResponse >{
 console.log({body});
 
  await this.authenticationService.signup(body)
return successResponse()
}

@Post('resend-confirm-email')
async resendConfirmEmail(
  @Body()
   body: ResendConfirmEmailDto,
  ):Promise<IResponse>{
 
  await this.authenticationService.resendConfirmEmail(body)
return successResponse()
}

@Patch('confirm-email')
async ConfirmEmail(
  @Body()
   body: ConfirmEmailDto,
  ):Promise< IResponse>{
 
  await this.authenticationService.ConfirmEmail(body)
return successResponse()
}
   @HttpCode(HttpStatus.OK)
  @Post("login")
  async login(
    @Body() body: LoginBodyDto
  ):Promise<IResponse<LoginResponse>> {
    const credentials = await this.authenticationService.login(body);
    return successResponse<LoginResponse>({
      message:"done",
      data:{credentials},
    });
  }
}