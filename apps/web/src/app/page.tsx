import Link from 'next/link';
import { Building2, TrendingUp, Shield, Zap } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
        <div className="container mx-auto px-4 py-20">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              Invest in Real Estate Through Blockchain
            </h1>
            <p className="text-xl mb-8 opacity-90">
              Fractional ownership made simple. Buy, sell, and trade tokenized real estate properties with complete transparency.
            </p>
            <div className="flex gap-4 justify-center">
              <Link
                href="/marketplace"
                className="px-8 py-3 bg-white text-primary rounded-lg font-semibold hover:bg-opacity-90 transition"
              >
                Explore Properties
              </Link>
              <Link
                href="/auth/register"
                className="px-8 py-3 border-2 border-white rounded-lg font-semibold hover:bg-white hover:text-primary transition"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Why Choose Us</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard
              icon={<Building2 className="w-10 h-10" />}
              title="Fractional Ownership"
              description="Own a piece of premium real estate with as little investment as you want"
            />
            <FeatureCard
              icon={<Shield className="w-10 h-10" />}
              title="Blockchain Security"
              description="All transactions secured by smart contracts on Ethereum blockchain"
            />
            <FeatureCard
              icon={<TrendingUp className="w-10 h-10" />}
              title="Liquid Investments"
              description="Buy and sell your property tokens anytime on our marketplace"
            />
            <FeatureCard
              icon={<Zap className="w-10 h-10" />}
              title="Instant Transactions"
              description="Complete ownership transfers in minutes, not months"
            />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-muted">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Start Investing?</h2>
          <p className="text-xl mb-8 text-muted-foreground">
            Join thousands of investors already building their real estate portfolio
          </p>
          <Link
            href="/auth/register"
            className="inline-block px-8 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition"
          >
            Create Your Account
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; 2025 Real Estate Tokenization Platform. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="p-6 border rounded-lg hover:shadow-lg transition">
      <div className="mb-4 text-primary">{icon}</div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
}
