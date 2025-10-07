'use client';

import { useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import useSWR from 'swr';
import { ArrowLeft, Rocket, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, formatDate, formatAddress } from '@/lib/utils';
import { api } from '@/lib/api';
import { toast } from 'sonner';

export default function AdminPropertyDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [isTokenizing, setIsTokenizing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data: property, error, mutate } = useSWR(
    `/properties/${id}`,
    (url) => api.get(url).then((res) => res.data)
  );

  const handleTokenize = async () => {
    if (!confirm('Are you sure you want to tokenize this property? This action cannot be undone.')) {
      return;
    }

    try {
      setIsTokenizing(true);
      await api.post(`/properties/${id}/tokenize`);
      toast.success('Property tokenization started!', {
        description: 'The smart contract is being deployed on the blockchain',
      });
      mutate();
    } catch (error: any) {
      toast.error('Tokenization failed', {
        description: error.response?.data?.message || 'Please try again',
      });
    } finally {
      setIsTokenizing(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this property? This action cannot be undone.')) {
      return;
    }

    try {
      setIsDeleting(true);
      await api.delete(`/properties/${id}`);
      toast.success('Property deleted successfully');
      router.push('/admin');
    } catch (error: any) {
      toast.error('Failed to delete property', {
        description: error.response?.data?.message || 'Please try again',
      });
      setIsDeleting(false);
    }
  };

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-destructive">Failed to load property</p>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3" />
          <div className="h-64 bg-muted rounded" />
        </div>
      </div>
    );
  }

  const canTokenize = property.status === 'APPROVED' && !property.contractAddress;
  const canDelete = property.status !== 'TOKENIZED';

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Link href="/admin" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-2 mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>
        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-4xl font-bold">{property.name}</h1>
              <Badge
                variant={
                  property.status === 'TOKENIZED'
                    ? 'default'
                    : property.status === 'PENDING_APPROVAL'
                    ? 'secondary'
                    : 'outline'
                }
              >
                {property.status}
              </Badge>
            </div>
            <p className="text-muted-foreground">
              {property.location.city}, {property.location.state}
            </p>
          </div>
          <div className="flex gap-2">
            {canTokenize && (
              <Button onClick={handleTokenize} disabled={isTokenizing}>
                <Rocket className="w-4 h-4 mr-2" />
                {isTokenizing ? 'Tokenizing...' : 'Tokenize Property'}
              </Button>
            )}
            {canDelete && (
              <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Property Details */}
          <Card>
            <CardHeader>
              <CardTitle>Property Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Description</h3>
                <p className="text-muted-foreground whitespace-pre-wrap">{property.description}</p>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Location</h3>
                <p className="text-muted-foreground">
                  {property.location.address}
                  <br />
                  {property.location.city}, {property.location.state} {property.location.zipCode}
                  <br />
                  {property.location.country}
                </p>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Type</h3>
                <Badge>{property.propertyType}</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Images */}
          {property.images && property.images.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Images</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  {property.images.map((url: string, index: number) => (
                    <div key={index} className="aspect-video bg-muted rounded-lg overflow-hidden">
                      <img src={url} alt={`Property ${index + 1}`} className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Blockchain Info */}
          {property.contractAddress && (
            <Card>
              <CardHeader>
                <CardTitle>Blockchain Information</CardTitle>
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

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Financial Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Value</span>
                <span className="font-semibold">{formatCurrency(property.totalValue)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Price per Token</span>
                <span className="font-semibold">{formatCurrency(property.pricePerToken)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Supply</span>
                <span className="font-semibold">{property.totalSupply}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Available Tokens</span>
                <span className="font-semibold">{property.availableTokens}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Status Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Created</span>
                <span>{formatDate(property.createdAt)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Last Updated</span>
                <span>{formatDate(property.updatedAt)}</span>
              </div>
            </CardContent>
          </Card>

          {property.status === 'DRAFT' && (
            <Card className="bg-muted/50">
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground">
                  This property is in draft status. Once you&apos;re ready, submit it for approval to make it available for tokenization.
                </p>
              </CardContent>
            </Card>
          )}

          {property.status === 'PENDING_APPROVAL' && (
            <Card className="bg-yellow-500/10">
              <CardContent className="pt-6">
                <p className="text-sm">
                  This property is pending admin approval. You&apos;ll be notified once it&apos;s reviewed.
                </p>
              </CardContent>
            </Card>
          )}

          {property.status === 'APPROVED' && !property.contractAddress && (
            <Card className="bg-green-500/10">
              <CardContent className="pt-6">
                <p className="text-sm mb-3">
                  Your property has been approved! Click the &quot;Tokenize Property&quot; button to deploy it on the blockchain.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
