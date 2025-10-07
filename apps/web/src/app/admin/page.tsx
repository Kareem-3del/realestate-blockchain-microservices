'use client';

import useSWR from 'swr';
import Link from 'next/link';
import { Plus, Building2, TrendingUp, Users, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, formatDate } from '@/lib/utils';
import { api } from '@/lib/api';

export default function AdminDashboardPage() {
  const { data: properties } = useSWR(
    '/users/me/properties',
    (url) => api.get(url).then((res) => res.data)
  );

  const stats = {
    totalProperties: properties?.length || 0,
    tokenized: properties?.filter((p: any) => p.status === 'TOKENIZED').length || 0,
    pending: properties?.filter((p: any) => p.status === 'PENDING_APPROVAL').length || 0,
    draft: properties?.filter((p: any) => p.status === 'DRAFT').length || 0,
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold mb-2">Property Management</h1>
          <p className="text-muted-foreground">Manage your real estate portfolio</p>
        </div>
        <Link href="/admin/properties/new">
          <Button size="lg">
            <Plus className="w-5 h-5 mr-2" />
            Add Property
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Properties</p>
                <p className="text-2xl font-bold">{stats.totalProperties}</p>
              </div>
              <div className="p-3 bg-primary/10 rounded-lg">
                <Building2 className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Tokenized</p>
                <p className="text-2xl font-bold">{stats.tokenized}</p>
              </div>
              <div className="p-3 bg-green-500/10 rounded-lg">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Pending Approval</p>
                <p className="text-2xl font-bold">{stats.pending}</p>
              </div>
              <div className="p-3 bg-yellow-500/10 rounded-lg">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Drafts</p>
                <p className="text-2xl font-bold">{stats.draft}</p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <Users className="w-6 h-6 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Properties List */}
      <Card>
        <CardHeader>
          <CardTitle>Your Properties</CardTitle>
        </CardHeader>
        <CardContent>
          {properties && properties.length > 0 ? (
            <div className="space-y-4">
              {properties.map((property: any) => (
                <Link
                  key={property.id}
                  href={`/admin/properties/${property.id}`}
                  className="block"
                >
                  <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg">{property.name}</h3>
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
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>{property.propertyType}</span>
                        <span>•</span>
                        <span>
                          {property.location.city}, {property.location.state}
                        </span>
                        <span>•</span>
                        <span>Created {formatDate(property.createdAt)}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-lg">{formatCurrency(property.totalValue)}</p>
                      <p className="text-sm text-muted-foreground">
                        {property.availableTokens} / {property.totalSupply} tokens available
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Building2 className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">No properties yet</p>
              <Link href="/admin/properties/new">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Your First Property
                </Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
