


import { config } from "dotenv";
import { resolve } from "node:path";

const NODE_ENV = process.env.NODE_ENV || "development";
config({ path: resolve(__dirname, `../../.env.${NODE_ENV}`) });

export const PORT = Number(process.env.PORT) || 3000;
export const DB_URI = process.env.DB_URI as string;
export const EMAIL = process.env.EMAIL as string;
export const EMAIL_PASS = process.env.EMAIL_PASS as string;

export const ACCESS_SECRET = process.env.ACCESS_SECRET as string;
export const REFRESH_SECRET = process.env.REFRESH_SECRET as string;
export const ACCESS_EXPIRES = process.env.ACCESS_EXPIRES || "15m";
export const REFRESH_EXPIRES = process.env.REFRESH_EXPIRES || "7d";