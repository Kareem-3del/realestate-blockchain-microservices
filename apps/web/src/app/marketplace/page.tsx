'use client';

import { useState } from 'react';
import useSWR from 'swr';
import Link from 'next/link';
import Image from 'next/image';
import { MapPin, TrendingUp } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Navbar } from '@/components/navbar';
import { formatCurrency, formatNumber } from '@/lib/utils';
import { api } from '@/lib/api';

export default function MarketplacePage() {
  const [page, setPage] = useState(1);
  const limit = 12;

  const { data, error, isLoading } = useSWR(
    `/properties/marketplace?page=${page}&limit=${limit}`,
    (url) => api.get(url).then((res) => res.data)
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Property Marketplace</h1>
          <p className="text-muted-foreground">
            Invest in tokenized real estate. Own a fraction, earn returns.
          </p>
        </div>

        {isLoading && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="overflow-hidden">
                <div className="h-48 bg-muted animate-pulse" />
                <CardContent className="p-4 space-y-3">
                  <div className="h-4 bg-muted rounded animate-pulse" />
                  <div className="h-4 bg-muted rounded w-3/4 animate-pulse" />
                  <div className="h-4 bg-muted rounded w-1/2 animate-pulse" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {error && (
          <div className="text-center py-12">
            <p className="text-destructive">Failed to load properties</p>
            <Button className="mt-4" onClick={() => window.location.reload()}>
              Retry
            </Button>
          </div>
        )}

        {data && data.properties && (
          <>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.properties.map((property: any) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>

            {data.properties.length === 0 && (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No properties available yet</p>
              </div>
            )}

            {data.pagination && data.pagination.totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-8">
                <Button
                  variant="outline"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  Previous
                </Button>
                <div className="flex items-center px-4">
                  Page {page} of {data.pagination.totalPages}
                </div>
                <Button
                  variant="outline"
                  onClick={() => setPage((p) => p + 1)}
                  disabled={page >= data.pagination.totalPages}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function PropertyCard({ property }: { property: any }) {
  const percentageSold = ((property.totalSupply - property.availableTokens) / property.totalSupply) * 100;

  return (
    <Link href={`/properties/${property.id}`}>
      <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer h-full">
        <div className="relative h-48">
          {property.images && property.images[0] ? (
            <Image
              src={property.images[0]}
              alt={property.name}
              fill
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full bg-muted flex items-center justify-center">
              <MapPin className="w-12 h-12 text-muted-foreground" />
            </div>
          )}
          <div className="absolute top-2 right-2">
            <Badge>{property.propertyType}</Badge>
          </div>
        </div>

        <CardContent className="p-4">
          <h3 className="font-semibold text-lg mb-1 line-clamp-1">{property.name}</h3>
          <div className="flex items-center text-sm text-muted-foreground mb-3">
            <MapPin className="w-4 h-4 mr-1" />
            <span className="line-clamp-1">
              {property.location.city}, {property.location.state}
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Property Value</span>
              <span className="font-semibold">{formatCurrency(property.totalValue)}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Price per Token</span>
              <span className="font-semibold">{formatCurrency(property.pricePerToken)}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Available Tokens</span>
              <span className="font-semibold">
                {formatNumber(property.availableTokens)} / {formatNumber(property.totalSupply)}
              </span>
            </div>

            <div className="pt-2">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-muted-foreground">Sold</span>
                <span className="font-medium">{percentageSold.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full transition-all"
                  style={{ width: `${percentageSold}%` }}
                />
              </div>
            </div>
          </div>

          <Button className="w-full mt-4">
            <TrendingUp className="w-4 h-4 mr-2" />
            View Details
          </Button>
        </CardContent>
      </Card>
    </Link>
  );
}
