// import { Injectable } from '@angular/core';
// import { ActivatedRouteSnapshot, CanActivate, CanActivateChild, CanLoad, Route, Router, RouterStateSnapshot, UrlSegment, UrlTree } from '@angular/router';
// import { Observable } from 'rxjs';
// import { SecurityService } from '../services/security.service';

// @Injectable({
//   providedIn: 'root'
// })
// export class AuthGuard implements CanLoad, CanActivate, CanActivateChild {

//   constructor(
//     private securityService: SecurityService,
//     private router: Router
//   ) { }

//   canLoad(route: Route, segments: UrlSegment[]): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {

//     let claimType = "";


//     if (route.data && route.data["claimType"]) {
//       claimType = route.data["claimType"];
//     }

//     if (!this.isAuthorize(claimType)) {
//       this.router.navigate(['/login'], {
//         // queryParams: { redirectTo: state.url }
//       });
//       return false;
//     }


//     // if (!this.securityService.isAuthenticated) {
//     //   this.router.navigate(['/login']);
//     //   return false;
//     // }

//     // if (route.data && route.data.roles && route.data.roles.indexOf(this.userService.role) === -1) {
//     //   return false;
//     // }
//     return true;

//   }

//   canActivate(
//     route: ActivatedRouteSnapshot,
//     state: RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {


//     const claimType: string = route.data["claimType"];

//     if (!this.isAuthorize(claimType)) {
//       this.router.navigate(['/login'], {
//         // queryParams: { redirectTo: state.url }
//       });
//       return false;
//     }


//     // if (!this.securityService.isAuthenticated) {
//     //   this.router.navigate(['/login'], {
//     //     // queryParams: { redirectTo: state.url }
//     //   });
//     //   return false;
//     // }

//     // if (route.data.roles && route.data.roles.indexOf(this.securityService.role) === -1) {
//     //   // role not authorised so redirect to home page
//     //   this.router.navigate(['/']);
//     //   return false;
//     // }

//     // authorised so return true
//     return true;

//   }

//   isAuthorize(claimType: any = null): boolean {

//     let bClaim = true;

//     if (claimType) {
//       bClaim = this.securityService.hasClaim(claimType);
//     }

//     return this.securityService.isAuthenticated && bClaim;

//     // if (!this.securityService.isAuthenticated) {
//     //   // this.router.navigate(['/login']);
//     //   return false;
//     // }

//     // return true;
//   }

//   canActivateChild(childRoute: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {

//     return this.canActivate(childRoute, state);

//   }
// }
