export interface TokenModel {
    userId: string;
    name: string;
    claims: string | string[];
    role: string | string[];
    exp: number;
}