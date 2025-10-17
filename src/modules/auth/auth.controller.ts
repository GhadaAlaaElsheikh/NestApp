import {  
  Body,
  Controller,
   Get,
       HttpCode,
       HttpException,
       HttpStatus,
       Patch,
       Post,
       Query,
       UsePipes,
       ValidationPipe,
       } from "@nestjs/common";
  
import { AuthenticationService } from "./auth.service";
import { ConfirmEmailDto, LoginBodyDto, ResendConfirmEmailDto, SignupBodyDto } from "./dto/auth.dto";
import { LoginCredentialsRespone } from "src/common";
import { LoginResponse } from "./entities/auth.entity";
 
  
@Controller("auth")
export class AuthenticationController{
constructor(private readonly authenticationService:AuthenticationService){}
 
@Post('signup')
async signup(
  @Body()
   body:SignupBodyDto,
  ):Promise<{
 message:string
}>{
 
 console.log({ body});
 
  await this.authenticationService.signup(body)
return {message:'done'}
}

@Post('resend-confirm-email')
async resendConfirmEmail(
  @Body()
   body: ResendConfirmEmailDto,
  ):Promise<{
 message:string
}>{
 
  await this.authenticationService.resendConfirmEmail(body)
return {message:'done'}
}

@Patch('confirm-email')
async ConfirmEmail(
  @Body()
   body: ConfirmEmailDto,
  ):Promise<{
 message:string
}>{
 
  await this.authenticationService.ConfirmEmail(body)
return {message:'done'}
}
   @HttpCode(HttpStatus.OK)
  @Post("login")
  async login(
    @Body() body: LoginBodyDto
  ):Promise<LoginResponse> {
    const credentials = await this.authenticationService.login(body);
    return { message:"done", data:{credentials} };
  }
}