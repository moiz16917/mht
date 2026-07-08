import { HttpHandlerFn, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { SecurityService } from '../services';

// export const authInterceptor: HttpInterceptorFn = (req, next) => {
//   return next(req);
// };

export const httpAuthInterceptor: HttpInterceptorFn = (
  request: HttpRequest<unknown>,
  next: HttpHandlerFn,
) => {
  const router = inject(Router);
  const userService = inject(SecurityService);

  const token = userService.token();

  const clonedReq = token
    ? request.clone({
        headers: request.headers.set('Authorization', `Bearer ${token}`),
      })
    : request.clone();

  return next(clonedReq).pipe(
    tap({
      error: (err) => {
        if (err.status === 401) {
          userService.logout();
          router.navigateByUrl('/login');
        } else if (err.status === 403) {
          router.navigateByUrl('/forbidden');
        }
      },
    }),
  );
};

// export const authInterceptor = (request: HttpRequest<unknown>, next: HttpHandlerFn) => {
//   let clonedReq = null;

//   let router = inject(Router);
//   let userService = inject(SecurityService);

//   if (userService.token != null) {
//     clonedReq = request.clone({
//       headers: request.headers.set(
//         'Authorization',
//         'Bearer ' + userService.token
//       ),
//     });
//   } else {
//     clonedReq = request.clone();
//   }

//   return next(clonedReq).pipe(
//     tap({
//       // next: (succ) => { },
//       error: (err) => {
//         if (err.status === 401) {
//           // localStorage.removeItem('token');
//           userService.logout();
//           router.navigateByUrl('/login');
//         } else if (err.status === 403) { router.navigateByUrl('/forbidden'); }
//       }
//     })
//   );
// };
