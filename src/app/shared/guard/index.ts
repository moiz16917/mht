import { inject } from "@angular/core";
import { SecurityService } from "../services";
import { Router } from "@angular/router";

export const canMatchFn = (claim: string | string[] | null = null) => {
    return () => {
        const security: SecurityService = inject(SecurityService);
        const result = security.isAuthorize(claim);
        if (!result) {
            inject(Router).navigate(['/login']);
        }
        return result;
    }
};

// export const canMatchFn: CanActivateFn = (next: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean => {

//     let claim = "";
//     if (next.data && next.data["roles"]) {
//         claim = next.data["roles"];
//     }

//     const security: SecurityService = Inject(SecurityService);
//     const result = security.isAuthorize(claim);
//     if (!result) {
//         inject(Router).navigate(['/login']);
//     }
//     return result;
// }