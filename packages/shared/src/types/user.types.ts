import { z } from 'zod';

export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER',
  PROPERTY_OWNER = 'PROPERTY_OWNER',
}

export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  walletAddress: z.string().optional(),
  role: z.nativeEnum(UserRole),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  isEmailVerified: z.boolean().default(false),
  isActive: z.boolean().default(true),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type User = z.infer<typeof UserSchema>;

export const CreateUserSchema = UserSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type CreateUser = z.infer<typeof CreateUserSchema>;

export const UpdateUserSchema = CreateUserSchema.partial();

export type UpdateUser = z.infer<typeof UpdateUserSchema>;
