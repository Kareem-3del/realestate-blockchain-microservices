'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Building2, Wallet, LogOut, User, LayoutDashboard, Settings } from 'lucide-react';
import { Button } from './ui/button';
import { useAuth } from '@/contexts/auth-context';
import { useWeb3 } from '@/contexts/web3-context';
import { formatAddress } from '@/lib/utils';

export function Navbar() {
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuth();
  const { account, isConnected, connectWallet, disconnectWallet } = useWeb3();

  const isAdmin = user?.role === 'ADMIN' || user?.role === 'PROPERTY_OWNER';

  const navLinks = [
    { href: '/marketplace', label: 'Marketplace' },
    { href: '/dashboard', label: 'Dashboard', protected: true },
    { href: '/admin', label: 'Admin', protected: true, adminOnly: true },
  ];

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2 font-bold text-xl">
              <Building2 className="w-6 h-6" />
              <span>RealEstate</span>
            </Link>

            <div className="hidden md:flex items-center gap-4">
              {navLinks.map((link) => {
                if (link.protected && !isAuthenticated) return null;
                if (link.adminOnly && !isAdmin) return null;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`text-sm font-medium transition-colors hover:text-primary ${
                      pathname?.startsWith(link.href) ? 'text-primary' : 'text-muted-foreground'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isConnected && account && (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 border rounded-md text-sm">
                <Wallet className="w-4 h-4" />
                <span>{formatAddress(account)}</span>
              </div>
            )}

            {isAuthenticated ? (
              <>
                {isAdmin && (
                  <Link href="/admin">
                    <Button variant="ghost" size="sm">
                      <Settings className="w-4 h-4 mr-2" />
                      Admin
                    </Button>
                  </Link>
                )}
                <Link href="/dashboard">
                  <Button variant="ghost" size="sm">
                    <LayoutDashboard className="w-4 h-4 mr-2" />
                    Dashboard
                  </Button>
                </Link>
                <Button variant="ghost" size="sm" onClick={logout}>
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                {!isConnected ? (
                  <Button size="sm" onClick={connectWallet}>
                    <Wallet className="w-4 h-4 mr-2" />
                    Connect Wallet
                  </Button>
                ) : (
                  <Button size="sm" variant="outline" onClick={disconnectWallet}>
                    Disconnect
                  </Button>
                )}
                <Link href="/auth/login">
                  <Button variant="outline" size="sm">
                    Login
                  </Button>
                </Link>
                <Link href="/auth/register">
                  <Button size="sm">Sign Up</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
