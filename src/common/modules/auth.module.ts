import { Global, Module } from "@nestjs/common";
import { OtpRepository, TokenModel, TokenRepository, UserModel, UserRepository } from "src/DB";
import { JwtService } from "@nestjs/jwt";
import { TokenService } from "../services/token.service";

@Global()
@Module({
  imports: [UserModel, TokenModel], 
  controllers: [],
  providers: [
   
    UserRepository,
   
     JwtService,
      TokenService, 
      TokenRepository,
    ], 
  exports: [
    UserRepository,
    
     JwtService, 
     TokenRepository,
      TokenService, 
      TokenModel, 
      UserModel
    ], 
})
export class SharedAuthenticationModule {}
