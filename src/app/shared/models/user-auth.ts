import { Claim } from './clams';

export interface UserAuth {
    userId: string;
    userName: string;
    role: string;
    exp: string;

    name: string;
    claims: Claim[];
}

    //claims: Claim[] = [];
    // getValueOfProperty(obj: any, key:string):boolean {
    //   let ret = obj[key];
    //   return ret;
    // }
//   }