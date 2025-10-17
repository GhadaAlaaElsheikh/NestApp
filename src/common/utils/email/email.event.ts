import { EventEmitter } from "node:events";
import Mail from "nodemailer/lib/mailer";
import { sendEmail } from "../email/send.email";
import { verifyEmail } from "./verify.email";
import { OtpEnum } from "src/common/enums";
 

interface IEmail extends Mail.Options{
  otp:string;
}
export const emailEvent = new EventEmitter()
emailEvent.on(OtpEnum.confirmEmail,
  async(data: IEmail)=>{

    try {
      data.subject =OtpEnum.confirmEmail,
      data.html=verifyEmail(data.otp,data.subject)
      await sendEmail(data)
    } catch (error) {
      console.log(`fail confirm email ${error} `);
      
    }
  }
)

emailEvent.on(OtpEnum.resetPassword,
  async(data: IEmail)=>{

    try {
      data.subject =OtpEnum.resetPassword,
      data.html=verifyEmail(data.otp,data.subject)
      await sendEmail(data)
    } catch (error) {
      console.log(`fail confirm email ${error} `);
      
    }
  }
)