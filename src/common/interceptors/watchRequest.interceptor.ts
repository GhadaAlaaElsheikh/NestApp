import { CallHandler, ExecutionContext, Injectable, NestInterceptor, RequestTimeoutException } from "@nestjs/common";
import { Observable, throwError, TimeoutError } from "rxjs";
import {catchError, tap, timeout} from 'rxjs/operators'

@Injectable()
export class LogginInterceptor implements NestInterceptor{
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
 
      console.log('before...');
      

      const now = Date.now()
      return next
       .handle()
       .pipe(
        timeout(10000),
        catchError((err)=>{
          if (err instanceof TimeoutError) {
            return throwError(()=> new RequestTimeoutException())
          }
          return throwError(()=> err)
        })
        ,tap(() => console.log(`after...${Date.now() - now}ms`)),
        )
      
    }
  }
