import { LoginCredentialsRespone } from "src/common";


export class LoginResponse{
  message: string;
  data:{credentials: LoginCredentialsRespone}
}