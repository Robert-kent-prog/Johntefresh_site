import { Bot, LineChart, Users, ArrowRight, Zap, Shield, TrendingUp } from 'lucide-react';
import { useAuth } from './AuthContext';
import { useNavigate } from 'react-router';

const features = [
  {
    icon: LineChart,
    title: 'Analysis Tool',
    description: 'Advanced digit analysis, tick prediction, and real-time market insights powered by statistical models.',
    color: 'text-[#00A8E8]',
    bg: 'bg-[#00A8E8]/10',
  },
  {
    icon: Bot,
    title: 'Trading Bots',
    description: 'Pre-built and custom trading bots with strategies like Martingale, Over/Under, and digit-based trading.',
    color: 'text-[#00D2A0]',
    bg: 'bg-[#00D2A0]/10',
  },
  {
    icon: Users,
    title: 'Copy Trading',
    description: 'Follow top-performing traders and automatically replicate their trades in your account.',
    color: 'text-[#C084FC]',
    bg: 'bg-[#C084FC]/10',
  },
];

export function LandingPage() {
  const { login, isLoggedIn } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-full flex flex-col px-4 py-10">
      <section className="max-w-5xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm mb-8">
          <Zap className="w-3.5 h-3.5" />
          Powered by Deriv API
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl text-foreground max-w-3xl mx-auto mb-6 leading-tight">
          Johtehfresh trading site
        </h1>

        <p className="text-muted-foreground max-w-xl mx-auto mb-10 text-sm sm:text-base">
          Browse all tools without login. Trading actions redirect to Deriv authentication.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-10">
          <button
            onClick={() => navigate('/dashboard')}
            className="px-8 py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl transition-all flex items-center justify-center gap-2"
          >
            Open Dashboard
            <ArrowRight className="w-4 h-4" />
          </button>
          {!isLoggedIn && (
            <button
              onClick={login}
              className="px-8 py-3 border border-border hover:border-primary/50 text-foreground rounded-xl transition-all"
            >
              Login with Deriv
            </button>
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {features.map((feature) => (
            <div key={feature.title} className="bg-card border border-border rounded-2xl p-6">
              <div className={`w-12 h-12 rounded-xl ${feature.bg} flex items-center justify-center mb-4 mx-auto`}>
                <feature.icon className={`w-6 h-6 ${feature.color}`} />
              </div>
              <h3 className="text-foreground mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 bg-card border border-border rounded-2xl p-6 text-center">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Shield className="w-5 h-5 text-primary" />
            <TrendingUp className="w-5 h-5 text-success" />
          </div>
          <p className="text-sm text-muted-foreground">Deriv login/signup is handled by Deriv OAuth.</p>
        </div>
      </section>
    </div>
  );
}
