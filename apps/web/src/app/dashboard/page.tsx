'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import useSWR from 'swr';
import Link from 'next/link';
import { TrendingUp, Building2, Clock, ArrowUpRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Navbar } from '@/components/navbar';
import { useAuth } from '@/contexts/auth-context';
import { formatCurrency, formatDate, formatNumber, formatAddress } from '@/lib/utils';
import { api } from '@/lib/api';

export default function DashboardPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, user } = useAuth();

  const { data: portfolio } = useSWR(
    isAuthenticated ? '/users/me/portfolio' : null,
    (url) => api.get(url).then((res) => res.data)
  );

  const { data: transactions } = useSWR(
    isAuthenticated ? '/transactions/my-transactions?limit=10' : null,
    (url) => api.get(url).then((res) => res.data)
  );

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/auth/login');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-1/3" />
            <div className="grid md:grid-cols-3 gap-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-32 bg-muted rounded" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">
            Welcome back, {user?.firstName}!
          </h1>
          <p className="text-muted-foreground">Track your real estate portfolio and investments</p>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Investment</p>
                  <p className="text-2xl font-bold">
                    {portfolio ? formatCurrency(portfolio.totalInvestment) : '$0'}
                  </p>
                </div>
                <div className="p-3 bg-primary/10 rounded-lg">
                  <TrendingUp className="w-6 h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Properties Owned</p>
                  <p className="text-2xl font-bold">
                    {portfolio ? portfolio.totalProperties : 0}
                  </p>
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
                  <p className="text-sm text-muted-foreground mb-1">Total Transactions</p>
                  <p className="text-2xl font-bold">
                    {transactions ? transactions.pagination.total : 0}
                  </p>
                </div>
                <div className="p-3 bg-primary/10 rounded-lg">
                  <Clock className="w-6 h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Portfolio */}
          <Card>
            <CardHeader>
              <CardTitle>My Portfolio</CardTitle>
            </CardHeader>
            <CardContent>
              {portfolio && portfolio.ownedTokens.length > 0 ? (
                <div className="space-y-4">
                  {portfolio.ownedTokens.map((item: any) => (
                    <Link
                      key={item.id}
                      href={`/properties/${item.property.id}`}
                      className="block"
                    >
                      <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition">
                        <div className="flex-1">
                          <h4 className="font-semibold mb-1">{item.property.name}</h4>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Badge variant="outline" className="text-xs">
                              {item.property.propertyType}
                            </Badge>
                            <span>•</span>
                            <span>{formatNumber(item.tokenAmount)} tokens</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">
                            {formatCurrency(item.tokenAmount * item.property.pricePerToken)}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {formatCurrency(item.property.pricePerToken)}/token
                          </p>
                        </div>
                        <ArrowUpRight className="w-5 h-5 ml-4 text-muted-foreground" />
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Building2 className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground mb-4">
                    You don&apos;t own any property tokens yet
                  </p>
                  <Link
                    href="/marketplace"
                    className="text-primary hover:underline"
                  >
                    Explore Marketplace
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Transactions */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              {transactions && transactions.transactions.length > 0 ? (
                <div className="space-y-4">
                  {transactions.transactions.map((tx: any) => (
                    <div key={tx.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <h4 className="font-semibold mb-1">{tx.property.name}</h4>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Badge
                            variant={
                              tx.status === 'COMPLETED'
                                ? 'default'
                                : tx.status === 'PENDING'
                                ? 'secondary'
                                : 'destructive'
                            }
                            className="text-xs"
                          >
                            {tx.status}
                          </Badge>
                          <span>•</span>
                          <span>{formatDate(tx.createdAt)}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{formatNumber(tx.tokenAmount)} tokens</p>
                        <p className="text-sm text-muted-foreground">
                          {formatCurrency(tx.totalPrice)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Clock className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No transactions yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
