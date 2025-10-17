import { BadRequestException, ConflictException, Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { compareHash, createNumericalOtp, emailEvent, generateHash, IUser, LoginCredentialsRespone, OtpEnum, ProviderEnum, SecurityService } from "src/common";
import { User, UserDocument } from "src/DB/model";
import { ConfirmEmailDto, LoginBodyDto, ResendConfirmEmailDto, SignupBodyDto } from "./dto/auth.dto";
import { OtpRepository, UserRepository } from "src/DB";
import { sign } from "jsonwebtoken";
import { JwtService } from "@nestjs/jwt";
import { TokenService } from "src/common/services/token.service";

 

@Injectable()
export class AuthenticationService{
  private users: IUser[]=[];
constructor( 
  private readonly userRepository:UserRepository,
  private readonly otpRepository:OtpRepository,
  private readonly securityService:SecurityService,
  private readonly tokenService:TokenService,
){}

private async createConfirmEmailOtp(userId:Types.ObjectId){
await this.otpRepository.create({
  data:[{
    code:createNumericalOtp(),
     expiredAt:new Date(Date.now()+ 2*60*1000),
    createdBy:userId,
    type:OtpEnum.confirmEmail,
  }]
})
}
async signup(data:SignupBodyDto):Promise<string>{
 const {email, password, username} = data;
 const checkUserExist = await this.userRepository.findOne({filter:{email}})
if (checkUserExist) {
  throw new ConflictException("email already exist")
}
const [user] = await this.userRepository.create({
  data:[
    {
      username,email,
      password
    }
  ]
})
if (!user) {
  throw new BadRequestException(
    "fail to signup this account please try again later"
  )
}
 await this.createConfirmEmailOtp(user._id)
  return "done";
} 
async resendConfirmEmail(data:ResendConfirmEmailDto):Promise<string>{
 const {email} = data;
 const user = await this.userRepository.findOne({
  filter:{email, confirmedAt:{$exists:false}},
  options:{
    populate:[{path:"otp", match:{type:OtpEnum.confirmEmail}}]
  }
})
console.log({user});

if (!user) {
  throw new NotFoundException("fail to find matching account")
}
 if (user.otp?.length) {
  throw new ConflictException(`sorry we cannot grante you new otp util the existing one become expired please try again after${user.otp[0].expiredAt}`)
 }
  await this.createConfirmEmailOtp(user._id)
  return "done";
} 
async ConfirmEmail(data:ConfirmEmailDto):Promise<string>{
 const {email,code} = data;
 const user = await this.userRepository.findOne({
  filter:{email, confirmedAt:{$exists:false}},
  options:{
    populate:[{path:"otp", match:{type:OtpEnum.confirmEmail}}]
  }
})
console.log({user});

if (!user) {
  throw new NotFoundException("fail to find matching account")
}
 if (!(user.otp?.length && await this.securityService.compareHsh(code, user.otp[0].code))) {
  throw new BadRequestException('invalid otp')
 }
    //user.confirmedAt  = new Date()
  //  await user.save()
    await this.otpRepository.deleteOne({filter:{_id:user.otp[0]._id}})
  return "done";
} 
  async login(data: LoginBodyDto): Promise< LoginCredentialsRespone> {
    const { email, password } = data;

   
    const user = await this.userRepository.findOne({ filter: { email, confirmedAt:{$exists:true}, provider:ProviderEnum.SYSTEM} });
    if (!user) {
      throw new NotFoundException("fail to find matching account");
    }
 
      
    if (!await compareHash(password, user.password)) {
      throw new UnauthorizedException("Invalid email or password");
    }
    const credentials = await this.tokenService.createLoginCredentials(user as UserDocument)
    return credentials;
  }
}