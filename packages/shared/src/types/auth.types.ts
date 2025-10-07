import { z } from 'zod';
import { UserRole } from './user.types';

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export type Login = z.infer<typeof LoginSchema>;

export const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  walletAddress: z.string().optional(),
});

export type Register = z.infer<typeof RegisterSchema>;

export const WalletAuthSchema = z.object({
  walletAddress: z.string(),
  signature: z.string(),
  message: z.string(),
});

export type WalletAuth = z.infer<typeof WalletAuthSchema>;

export const JwtPayloadSchema = z.object({
  userId: z.string().uuid(),
  email: z.string().email(),
  role: z.nativeEnum(UserRole),
  walletAddress: z.string().optional(),
});

export type JwtPayload = z.infer<typeof JwtPayloadSchema>;

export const AuthResponseSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  user: z.object({
    id: z.string().uuid(),
    email: z.string().email(),
    role: z.nativeEnum(UserRole),
    walletAddress: z.string().optional(),
  }),
});

export type AuthResponse = z.infer<typeof AuthResponseSchema>;
