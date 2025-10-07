import { z } from 'zod';

export enum PropertyStatus {
  DRAFT = 'DRAFT',
  PENDING_APPROVAL = 'PENDING_APPROVAL',
  APPROVED = 'APPROVED',
  TOKENIZED = 'TOKENIZED',
  SOLD_OUT = 'SOLD_OUT',
  REJECTED = 'REJECTED',
}

export enum PropertyType {
  RESIDENTIAL = 'RESIDENTIAL',
  COMMERCIAL = 'COMMERCIAL',
  INDUSTRIAL = 'INDUSTRIAL',
  LAND = 'LAND',
}

export const PropertySchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  description: z.string(),
  propertyType: z.nativeEnum(PropertyType),
  location: z.object({
    address: z.string(),
    city: z.string(),
    state: z.string(),
    country: z.string(),
    zipCode: z.string(),
    latitude: z.number().optional(),
    longitude: z.number().optional(),
  }),
  totalValue: z.number().positive(),
  totalSupply: z.number().int().positive(),
  pricePerToken: z.number().positive(),
  availableTokens: z.number().int().nonnegative(),
  images: z.array(z.string().url()),
  documents: z.array(z.string().url()).optional(),
  status: z.nativeEnum(PropertyStatus),
  contractAddress: z.string().optional(),
  tokenSymbol: z.string().optional(),
  ownerId: z.string().uuid(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type Property = z.infer<typeof PropertySchema>;

export const CreatePropertySchema = PropertySchema.omit({
  id: true,
  status: true,
  contractAddress: true,
  availableTokens: true,
  createdAt: true,
  updatedAt: true,
});

export type CreateProperty = z.infer<typeof CreatePropertySchema>;

export const UpdatePropertySchema = CreatePropertySchema.partial();

export type UpdateProperty = z.infer<typeof UpdatePropertySchema>;
