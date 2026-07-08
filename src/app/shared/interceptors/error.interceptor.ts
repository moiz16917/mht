import { HttpErrorResponse, HttpHandlerFn, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { Observable, catchError, from, map, of, throwError } from 'rxjs';

// export const errorInterceptor: HttpInterceptorFn = (req, next) => {
//   return next(req);
// };

export const httpErrorInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
) => {
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let errorMessage = '';

      if (typeof error.error === 'string') {
        errorMessage = error.error;
      }
      // else if (error.error instanceof Blob && error.error.type === 'text/plain') {
      //   return of(error.error.text().then((text) => throwError(() => text)));
      // }
      else if (error.error instanceof Blob && error.error.type === 'text/plain') {
        return from(Promise.resolve(error).then(async x => { throw (await x.error.text()) }));
      }
      // else if (error.error instanceof Blob && error.error.type === 'text/plain') {
      //   return parseerrorblob(error).pipe(err => {
      //     console.log(err);
      //     return throwError(() => err)
      //   });
      // }
      else if (error.error instanceof ErrorEvent) {
        // client-side error
        errorMessage = `Error: ${ error.error.message }`;
      } else if (error.status == 0) {
        errorMessage = error.statusText;
      } else {
        // server-side error
        //errorMessage = `!Error Status: ${ error.status }\nMessage: ${ error.message }`;
        errorMessage = "Server Error";
      }
      return throwError(() => errorMessage);
    }),
  );
};



// export const errorInterceptor22 = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
//   return next(req)
//     .pipe(
//       catchError((error: HttpErrorResponse) => {
//         let errorMessage = '';

//         if (error.error instanceof Blob && error.error.type === 'text/plain') {
//           return of(error.error.text().then((text) => throwError(() => text)));
//         }
//         else if (typeof error.error === 'string') {
//           errorMessage = error.error;
//         }
//         else if (error.error instanceof ErrorEvent) {
//           // client-side error
//           errorMessage = `Error: ${ error.error.message }`;
//         } else if (error.status == 0) {
//           errorMessage = error.statusText;
//         } else {
//           // server-side error
//           //errorMessage = `!Error Status: ${ error.status }\nMessage: ${ error.message }`;
//           errorMessage = "Server Error";
//         }
//         return throwError(() => errorMessage);
//       })
//     );
// };


// function parseerrorblob(err: HttpErrorResponse): Observable<any> {
//   const reader = new FileReader();
//   const obs = new Observable((observer: any) => {
//     reader.onloadend = (e) => {
//       observer.error(new HttpErrorResponse({
//         // ...err,
//         error: reader.result as string,
//       }));
//       observer.complete();
//     };
//   });
//   reader.readAsText(err.error);
//   return obs;
// }