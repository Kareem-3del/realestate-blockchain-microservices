'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { api } from '@/lib/api';
import { toast } from 'sonner';

const propertySchema = z.object({
  name: z.string().min(1, 'Property name is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  propertyType: z.enum(['RESIDENTIAL', 'COMMERCIAL', 'INDUSTRIAL', 'LAND']),
  address: z.string().min(1, 'Address is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  country: z.string().min(1, 'Country is required'),
  zipCode: z.string().min(1, 'Zip code is required'),
  totalValue: z.number().positive('Total value must be positive'),
  totalSupply: z.number().int().positive('Total supply must be a positive integer'),
  pricePerToken: z.number().positive('Price per token must be positive'),
  images: z.string().url('Must be a valid URL').array().min(1, 'At least one image is required'),
});

type PropertyForm = z.infer<typeof propertySchema>;

export default function NewPropertyPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imageUrl, setImageUrl] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<PropertyForm>({
    resolver: zodResolver(propertySchema),
    defaultValues: {
      images: [],
      propertyType: 'RESIDENTIAL',
      country: 'USA',
    },
  });

  const images = watch('images') || [];

  const addImage = () => {
    if (imageUrl) {
      setValue('images', [...images, imageUrl]);
      setImageUrl('');
    }
  };

  const removeImage = (index: number) => {
    setValue(
      'images',
      images.filter((_, i) => i !== index)
    );
  };

  const onSubmit = async (data: PropertyForm) => {
    try {
      setIsSubmitting(true);

      const response = await api.post('/properties', {
        ...data,
        location: {
          address: data.address,
          city: data.city,
          state: data.state,
          country: data.country,
          zipCode: data.zipCode,
        },
      });

      toast.success('Property created successfully!');
      router.push(`/admin/properties/${response.data.id}`);
    } catch (error: any) {
      toast.error('Failed to create property', {
        description: error.response?.data?.message || 'Please try again',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Link href="/admin" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-2 mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>
        <h1 className="text-4xl font-bold mb-2">Add New Property</h1>
        <p className="text-muted-foreground">List a new property for tokenization</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Property Name</label>
                  <Input
                    placeholder="e.g., Luxury Apartment NYC Downtown"
                    {...register('name')}
                    disabled={isSubmitting}
                  />
                  {errors.name && <p className="text-sm text-destructive mt-1">{errors.name.message}</p>}
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Description</label>
                  <textarea
                    className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    placeholder="Describe the property, its features, and amenities..."
                    {...register('description')}
                    disabled={isSubmitting}
                  />
                  {errors.description && <p className="text-sm text-destructive mt-1">{errors.description.message}</p>}
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Property Type</label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    {...register('propertyType')}
                    disabled={isSubmitting}
                  >
                    <option value="RESIDENTIAL">Residential</option>
                    <option value="COMMERCIAL">Commercial</option>
                    <option value="INDUSTRIAL">Industrial</option>
                    <option value="LAND">Land</option>
                  </select>
                </div>
              </CardContent>
            </Card>

            {/* Location */}
            <Card>
              <CardHeader>
                <CardTitle>Location</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Street Address</label>
                  <Input
                    placeholder="123 Main Street"
                    {...register('address')}
                    disabled={isSubmitting}
                  />
                  {errors.address && <p className="text-sm text-destructive mt-1">{errors.address.message}</p>}
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">City</label>
                    <Input
                      placeholder="New York"
                      {...register('city')}
                      disabled={isSubmitting}
                    />
                    {errors.city && <p className="text-sm text-destructive mt-1">{errors.city.message}</p>}
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">State</label>
                    <Input
                      placeholder="NY"
                      {...register('state')}
                      disabled={isSubmitting}
                    />
                    {errors.state && <p className="text-sm text-destructive mt-1">{errors.state.message}</p>}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Country</label>
                    <Input
                      placeholder="USA"
                      {...register('country')}
                      disabled={isSubmitting}
                    />
                    {errors.country && <p className="text-sm text-destructive mt-1">{errors.country.message}</p>}
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">Zip Code</label>
                    <Input
                      placeholder="10001"
                      {...register('zipCode')}
                      disabled={isSubmitting}
                    />
                    {errors.zipCode && <p className="text-sm text-destructive mt-1">{errors.zipCode.message}</p>}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Images */}
            <Card>
              <CardHeader>
                <CardTitle>Property Images</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="https://example.com/image.jpg"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    disabled={isSubmitting}
                  />
                  <Button type="button" onClick={addImage} disabled={!imageUrl || isSubmitting}>
                    Add
                  </Button>
                </div>

                {images.length > 0 && (
                  <div className="space-y-2">
                    {images.map((url, index) => (
                      <div key={index} className="flex items-center gap-2 p-2 border rounded">
                        <span className="flex-1 text-sm truncate">{url}</span>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => removeImage(index)}
                          disabled={isSubmitting}
                        >
                          Remove
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                {errors.images && <p className="text-sm text-destructive">{errors.images.message}</p>}
              </CardContent>
            </Card>
          </div>

          {/* Tokenization Details */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Tokenization Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Total Property Value ($)</label>
                  <Input
                    type="number"
                    placeholder="1000000"
                    {...register('totalValue', { valueAsNumber: true })}
                    disabled={isSubmitting}
                  />
                  {errors.totalValue && <p className="text-sm text-destructive mt-1">{errors.totalValue.message}</p>}
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Total Token Supply</label>
                  <Input
                    type="number"
                    placeholder="10000"
                    {...register('totalSupply', { valueAsNumber: true })}
                    disabled={isSubmitting}
                  />
                  {errors.totalSupply && <p className="text-sm text-destructive mt-1">{errors.totalSupply.message}</p>}
                  <p className="text-xs text-muted-foreground mt-1">
                    Number of tokens to create for this property
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Price Per Token ($)</label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="100"
                    {...register('pricePerToken', { valueAsNumber: true })}
                    disabled={isSubmitting}
                  />
                  {errors.pricePerToken && <p className="text-sm text-destructive mt-1">{errors.pricePerToken.message}</p>}
                  <p className="text-xs text-muted-foreground mt-1">
                    Price investors will pay per token
                  </p>
                </div>

                <div className="pt-4 border-t">
                  <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
                    {isSubmitting ? 'Creating...' : 'Create Property'}
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2 text-center">
                    Property will be created as draft and require approval
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
