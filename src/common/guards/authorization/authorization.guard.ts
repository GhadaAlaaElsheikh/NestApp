import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { roleName } from 'src/common/decorators/role.decorator';
import { RoleEnum } from 'src/common/enums';

@Injectable()
export class AuthorizationGuard implements CanActivate {
  constructor(
     
    private readonly reflector:Reflector,
  ){}
    canActivate(
    context: ExecutionContext,
  ):boolean  {
 const accessRoles:RoleEnum[]=
 this.reflector.getAllAndOverride<RoleEnum[]>(roleName,[

 ])?? []
let  role:RoleEnum= RoleEnum.user
 switch (context.getType()) {
  case 'http':
     role = context.switchToHttp().getRequest().Credentials.user.role
    break;
 
  default:
    break;
 }
 return accessRoles.includes(role)
}
}
