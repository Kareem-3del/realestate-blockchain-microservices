'use client';

import { useState } from 'react';
import { use } from 'react';
import useSWR from 'swr';
import Image from 'next/image';
import { MapPin, Building2, TrendingUp, Clock, Shield } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Navbar } from '@/components/navbar';
import { useAuth } from '@/contexts/auth-context';
import { useWeb3 } from '@/contexts/web3-context';
import { formatCurrency, formatNumber, formatAddress, formatDate } from '@/lib/utils';
import { api } from '@/lib/api';
import { toast } from 'sonner';

export default function PropertyDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [tokenAmount, setTokenAmount] = useState(1);
  const [isPurchasing, setIsPurchasing] = useState(false);

  const { isAuthenticated } = useAuth();
  const { account, isConnected } = useWeb3();

  const { data: property, error, mutate } = useSWR(
    `/properties/${id}`,
    (url) => api.get(url).then((res) => res.data)
  );

  const handlePurchase = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to purchase tokens');
      return;
    }

    if (!isConnected || !account) {
      toast.error('Please connect your wallet');
      return;
    }

    if (tokenAmount < 1 || tokenAmount > property.availableTokens) {
      toast.error('Invalid token amount');
      return;
    }

    try {
      setIsPurchasing(true);

      const response = await api.post('/transactions/purchase', {
        propertyId: id,
        tokenAmount,
        toAddress: account,
      });

      toast.success('Purchase initiated!', {
        description: 'Transaction is being processed on the blockchain',
      });

      // Refresh property data
      mutate();
    } catch (error: any) {
      toast.error('Purchase failed', {
        description: error.response?.data?.message || 'Please try again',
      });
    } finally {
      setIsPurchasing(false);
    }
  };

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <p className="text-destructive">Failed to load property</p>
          </div>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-96 bg-muted rounded-lg" />
            <div className="h-8 bg-muted rounded w-1/2" />
            <div className="h-4 bg-muted rounded w-1/3" />
          </div>
        </div>
      </div>
    );
  }

  const totalCost = tokenAmount * property.pricePerToken;
  const percentageSold = ((property.totalSupply - property.availableTokens) / property.totalSupply) * 100;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Property Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image Gallery */}
            <div className="relative h-96 rounded-lg overflow-hidden">
              {property.images && property.images[0] ? (
                <Image
                  src={property.images[0]}
                  alt={property.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full bg-muted flex items-center justify-center">
                  <Building2 className="w-24 h-24 text-muted-foreground" />
                </div>
              )}
            </div>

            {/* Property Info */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge>{property.propertyType}</Badge>
                <Badge variant="outline">{property.status}</Badge>
              </div>
              <h1 className="text-4xl font-bold mb-2">{property.name}</h1>
              <div className="flex items-center text-muted-foreground">
                <MapPin className="w-5 h-5 mr-2" />
                <span>
                  {property.location.address}, {property.location.city}, {property.location.state}{' '}
                  {property.location.zipCode}
                </span>
              </div>
            </div>

            {/* Description */}
            <Card>
              <CardHeader>
                <CardTitle>About this Property</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground whitespace-pre-wrap">{property.description}</p>
              </CardContent>
            </Card>

            {/* Stats */}
            <div className="grid md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <TrendingUp className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Value</p>
                      <p className="text-xl font-bold">{formatCurrency(property.totalValue)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Building2 className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Supply</p>
                      <p className="text-xl font-bold">{formatNumber(property.totalSupply)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Clock className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Listed</p>
                      <p className="text-xl font-bold">{formatDate(property.createdAt)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Blockchain Info */}
            {property.contractAddress && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    Blockchain Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Contract Address</span>
                    <span className="font-mono">{formatAddress(property.contractAddress)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Token Symbol</span>
                    <span className="font-mono">{property.tokenSymbol}</span>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Purchase Card */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Purchase Tokens</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Available</span>
                    <span className="font-semibold">
                      {formatNumber(property.availableTokens)} / {formatNumber(property.totalSupply)}
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full"
                      style={{ width: `${percentageSold}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {percentageSold.toFixed(1)}% sold
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Number of Tokens</label>
                  <Input
                    type="number"
                    min="1"
                    max={property.availableTokens}
                    value={tokenAmount}
                    onChange={(e) => setTokenAmount(parseInt(e.target.value) || 1)}
                    disabled={isPurchasing || property.availableTokens === 0}
                  />
                  <p className="text-xs text-muted-foreground">
                    Max: {formatNumber(property.availableTokens)} tokens
                  </p>
                </div>

                <div className="space-y-2 py-4 border-y">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Price per Token</span>
                    <span className="font-semibold">{formatCurrency(property.pricePerToken)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Quantity</span>
                    <span className="font-semibold">{tokenAmount}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total Cost</span>
                    <span>{formatCurrency(totalCost)}</span>
                  </div>
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  onClick={handlePurchase}
                  disabled={
                    isPurchasing ||
                    !isAuthenticated ||
                    !isConnected ||
                    property.availableTokens === 0
                  }
                >
                  {isPurchasing
                    ? 'Processing...'
                    : property.availableTokens === 0
                    ? 'Sold Out'
                    : 'Purchase Tokens'}
                </Button>

                {!isAuthenticated && (
                  <p className="text-sm text-center text-muted-foreground">
                    Please login to purchase tokens
                  </p>
                )}

                {!isConnected && isAuthenticated && (
                  <p className="text-sm text-center text-muted-foreground">
                    Please connect your wallet
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
