import { Injectable, signal, computed, effect } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs'; // Keep Observable for HTTP calls
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

import { LoginModel, ChangePasswordModel, TokenModel } from '../models';

@Injectable({
  providedIn: 'root'
})
export class SecurityService {

  readonly url = `${environment.url}/AuthUser`;
  readonly tokenStr = 'token';
  readonly usernameStr = 'currentUsername';

  // State managed by Signals
  private tokenSig = signal<string | null>(null);
  // private tokenVm = signal<TokenModel | null>(null);
  tokenVm = signal<TokenModel | null>(null);
  currentUsername = signal<string | null>(null);

  // Computed Signals for derivation and public access
  isLoggedIn = computed(() => !!this.tokenSig());
  token = computed(() => this.tokenSig());

  // Constructor and Initialization
  constructor(private http: HttpClient) {
    this.init();

    // Optional: Use an effect to react to changes in login status
    // For example, to log a message or perform side effects
    // effect(() => {
    //   console.log(`User logged in status: ${this.isLoggedIn()}`);
    // });
  }

  // --- Core Authentication Methods ---

  login(user: LoginModel): Observable<any> {
    return this.http.post(`${this.url}/Login`, user).pipe(
      tap((val: any) => {
        // Update Signals upon successful login
        this.setToken(val.token);
        this.setCurrentUser(val.username);
      })
    );
  }

  changePassword(user: ChangePasswordModel): Observable<any> {
    return this.http.post(`${this.url}/ChangePassword`, user);
  }

  /**
   * Updates the token signal, stores it in localStorage, and decodes it.
   * @param token The JWT token string.
   */
  setToken(token: string) {
    // 1. Update localStorage
    localStorage.setItem(this.tokenStr, token);

    // 2. Update the token signal
    this.tokenSig.set(token);

    // 3. Decode and update the tokenVm signal
    this.decodeToken(token);
  }

  setCurrentUser(username: string | null | undefined) {
    const normalizedUsername = username?.toString().trim() || null;

    if (normalizedUsername) {
      localStorage.setItem(this.usernameStr, normalizedUsername);
    } else {
      localStorage.removeItem(this.usernameStr);
    }

    this.currentUsername.set(normalizedUsername);
  }

  init() {
    const token = localStorage.getItem(this.tokenStr);
    if (token) {
      this.setToken(token);
    }

    const storedUsername = localStorage.getItem(this.usernameStr);
    if (storedUsername) {
      this.currentUsername.set(storedUsername);
    }
  }

  logout() {
    // Clear localStorage
    localStorage.removeItem(this.tokenStr);
    localStorage.removeItem(this.usernameStr);

    // Reset signals
    this.tokenSig.set(null);
    this.tokenVm.set(null);
    this.currentUsername.set(null);
  }

  // --- Authorization Methods ---

  /**
   * Checks if the user is authenticated and optionally has a required claim.
   * @param claimType A single claim string or an array of claims.
   * @returns boolean
   */
  isAuthorize(claimType: string | string[] | null = null): boolean {
    // The core check is based on the computed `isLoggedIn` signal value
    if (!this.isLoggedIn()) {
      return false;
    }

    if (claimType) {
      return this.hasClaim(claimType);
    }

    return true; // Authenticated with no specific claim required
  }

  /**
   * Checks if the current token contains the required claim(s).
   * @param claimType A single claim string or an array of claims.
   * @param claimValue Optional value to match against the claim type.
   * @returns boolean
   */
  hasClaim(claimType: string | string[], claimValue?: any): boolean {
    let ret = false;

    // Check against the current tokenVm
    const auth = this.tokenVm();
    if (!auth) return false;

    // See if an array of values was passed in.
    if (typeof claimType === "string") {
      ret = this.isClaimValid(auth, claimType, claimValue);
    }
    else {
      const claims: string[] = claimType;
      if (claims) {
        for (let index = 0; index < claims.length; index++) {
          ret = this.isClaimValid(auth, claims[index]);
          // If one is successful, then let them in
          if (ret) {
            break;
          }
        }
      }
    }

    return ret;
  }

  private isClaimValid(auth: TokenModel, claimType: string, claimValue?: string): boolean {
    let ret = false;

    // See if the claim type has a value
    // *hasClaim="'claimType:value'"
    if (claimType.indexOf(":") >= 0) {
      const words: string[] = claimType.split(":");
      claimType = words[0].toLowerCase();
      claimValue = words[1];
    }
    else {
      claimType = claimType.toLowerCase();
      // Either get the claim value, or assume 'true'
      claimValue = claimValue ? claimValue : "true";
    }

    // Attempt to find the claim
    if (auth.claims) {
      if (typeof auth.claims === 'string') {
        ret = auth.claims.toLowerCase() === claimType;
      }
      else if (Array.isArray(auth.claims)) {
        // Assuming claims is an array of strings
        ret = !!auth.claims.find(c => c.toLowerCase() === claimType);
      }
    }

    return ret;
  }

  private decodeToken(token: string) {
    try {
      const payloadBase64 = token.split('.')[1];
      const obj = <TokenModel>JSON.parse(atob(payloadBase64));

      const tokenVm: TokenModel = { ...obj };

      // Map 'role' to 'claims' as per original logic
      tokenVm.claims = tokenVm.role;

      // Update the TokenModel signal
      this.tokenVm.set(tokenVm);

    } catch (e) {
      // Failed to decode token, so clear the signal
      this.tokenVm.set(null);
      this.tokenSig.set(null);
    }
  }

  // --- Role Matching Method (Keep existing logic, adjusted for signals) ---

  /**
   * Checks if the user's role is included in the allowedRoles array.
   * NOTE: This logic reads directly from localStorage which is less reactive than using signals.
   * Using the signal value is recommended for reactivity.
   * * @param allowedRoles Array of allowed role strings.
   * @returns boolean
   */
  roleMatch(allowedRoles: string[]): boolean {
    const token = this.token(); // Get token from signal
    if (!token) return false;

    try {
      const payLoad = JSON.parse(
        window.atob(token.split('.')[1])
      );
      const userRole = payLoad.role;

      // Check if userRole is in allowedRoles
      // The original logic `findIndex > 1` seems incorrect for a simple match.
      // Assuming you want to check if *any* user role is included in allowedRoles.
      if (Array.isArray(userRole)) {
        return userRole.some(role => allowedRoles.includes(role));
      } else {
        return allowedRoles.includes(userRole);
      }

    } catch (e) {
      return false;
    }
  }
}