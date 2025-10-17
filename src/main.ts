import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { setDefaultLanguage } from './common';
import { LogginInterceptor } from './common/interceptors';

async function bootstrap() {
  const port: number | string = process.env.PORT ?? 5000
  const app = await NestFactory.create(AppModule);
 app.use(setDefaultLanguage)
  app.useGlobalInterceptors(new LogginInterceptor())
  await app.listen(port , ()=>{
console.log(`server is running on port ${port}`);

  });
}
bootstrap();
