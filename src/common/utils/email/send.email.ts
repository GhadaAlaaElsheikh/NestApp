
import { BadRequestException } from "@nestjs/common";
import {createTransport, Transporter} from "nodemailer";
import Mail from "nodemailer/lib/mailer";
 

export const sendEmail = async (data:Mail.Options):Promise<void> => {
  
  if (!data.html && !data.attachments?.length && !data.text) {
    throw new BadRequestException("missing email content")
  }

  const transporter 
   
  = createTransport({
    service: "gmail", 
    auth: {
      user: process.env.EMAIL_USER as string,
      pass: process.env.EMAIL_PASSWORD  as string
    },
  });

  const info = await transporter.sendMail({
    ...data,
    from: `${process.env.APPLICATION_NAME} <${process.env.EMAIL_USER}>`,
   
  });
  console.log("message sent",info.messageId);
  
};
