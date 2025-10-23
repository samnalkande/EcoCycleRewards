import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Coins, Leaf, MapPin, Recycle, TrendingUp, Trophy, Truck, Upload } from "lucide-react";
import { Logo } from "@/components/Logo";
import { Footer } from "@/components/Footer";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <Logo size="md" showText={true} />
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Hero Background with gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-chart-2/10" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSg0NiwgMjA0LCAxMTMsIDAuMSkiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-30" />
        
        <div className="relative max-w-7xl mx-auto px-6 py-20 text-center">
          <div className="flex items-center justify-center mb-6">
            <Leaf className="w-16 h-16 text-primary" />
          </div>
          
          <h1 className="font-display text-5xl md:text-7xl font-bold text-foreground mb-6 leading-tight">
            Turn E-Waste into <span className="text-primary">Rewards</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-3xl mx-auto leading-relaxed">
            Recycle your electronic waste responsibly and earn tokens for every kilogram collected. 
            Join our door-to-door collection service with real-time tracking.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button 
              size="lg" 
              className="text-lg px-8 py-6 min-h-14"
              onClick={() => window.location.href = '/api/login'}
              data-testid="button-get-started"
            >
              <Recycle className="w-5 h-5 mr-2" />
              Start Recycling Now
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="text-lg px-8 py-6 min-h-14 backdrop-blur-sm bg-background/50"
              onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
              data-testid="button-learn-more"
            >
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Impact Statistics Bar */}
      <section className="py-16 bg-primary/5 border-y border-primary/10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center" data-testid="stat-users">
              <div className="text-4xl md:text-5xl font-display font-bold text-chart-3 mb-2">
                10,000+
              </div>
              <div className="text-muted-foreground font-medium">Active Users</div>
            </div>
            <div className="text-center" data-testid="stat-ewaste">
              <div className="text-4xl md:text-5xl font-display font-bold text-chart-3 mb-2">
                50,000 kg
              </div>
              <div className="text-muted-foreground font-medium">E-Waste Collected</div>
            </div>
            <div className="text-center" data-testid="stat-tokens">
              <div className="text-4xl md:text-5xl font-display font-bold text-chart-3 mb-2">
                2M+
              </div>
              <div className="text-muted-foreground font-medium">Tokens Distributed</div>
            </div>
            <div className="text-center" data-testid="stat-co2">
              <div className="text-4xl md:text-5xl font-display font-bold text-chart-3 mb-2">
                100 tons
              </div>
              <div className="text-muted-foreground font-medium">CO₂ Saved</div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
              How It Works
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Three simple steps to make a positive environmental impact
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {/* Step 1 */}
            <div className="text-center group" data-testid="step-upload">
              <div className="relative inline-flex items-center justify-center w-24 h-24 rounded-full bg-primary/10 mb-6 group-hover:bg-primary/20 transition-colors">
                <div className="absolute -top-3 -right-3 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-display font-bold text-lg">
                  1
                </div>
                <Upload className="w-10 h-10 text-primary" />
              </div>
              <h3 className="font-display text-2xl font-semibold text-foreground mb-3">
                Upload E-Waste
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                Take photos of your electronic waste and submit them through our platform. 
                Enter the estimated weight to calculate potential tokens.
              </p>
            </div>

            {/* Step 2 */}
            <div className="text-center group" data-testid="step-pickup">
              <div className="relative inline-flex items-center justify-center w-24 h-24 rounded-full bg-primary/10 mb-6 group-hover:bg-primary/20 transition-colors">
                <div className="absolute -top-3 -right-3 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-display font-bold text-lg">
                  2
                </div>
                <Truck className="w-10 h-10 text-primary" />
              </div>
              <h3 className="font-display text-2xl font-semibold text-foreground mb-3">
                Schedule Pickup
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                Our collection team will schedule a convenient time for door-to-door pickup. 
                Track your van in real-time on the interactive map.
              </p>
            </div>

            {/* Step 3 */}
            <div className="text-center group" data-testid="step-earn">
              <div className="relative inline-flex items-center justify-center w-24 h-24 rounded-full bg-primary/10 mb-6 group-hover:bg-primary/20 transition-colors">
                <div className="absolute -top-3 -right-3 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-display font-bold text-lg">
                  3
                </div>
                <Coins className="w-10 h-10 text-primary" />
              </div>
              <h3 className="font-display text-2xl font-semibold text-foreground mb-3">
                Earn Tokens
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                Receive tokens based on the actual weight collected. 
                Use your tokens for rewards, discounts, or cashback.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Tokenized Rewards Explanation */}
      <section className="py-20 bg-gradient-to-br from-chart-3/5 to-primary/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-6">
                Tokenized Reward System
              </h2>
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                Our innovative token system rewards you for every kilogram of e-waste you recycle. 
                The more you recycle, the more you earn!
              </p>
              
              <div className="space-y-4">
                <Card className="p-6 border-2 border-primary/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-foreground mb-1">1-5 kg</div>
                      <div className="text-sm text-muted-foreground">Starting level</div>
                    </div>
                    <div className="text-2xl font-display font-bold text-chart-3">
                      10 tokens/kg
                    </div>
                  </div>
                </Card>
                
                <Card className="p-6 border-2 border-primary/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-foreground mb-1">5-20 kg</div>
                      <div className="text-sm text-muted-foreground">Regular recycler</div>
                    </div>
                    <div className="text-2xl font-display font-bold text-chart-3">
                      15 tokens/kg
                    </div>
                  </div>
                </Card>
                
                <Card className="p-6 border-2 border-primary/30 bg-primary/5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-foreground mb-1 flex items-center gap-2">
                        20+ kg
                        <Trophy className="w-4 h-4 text-chart-3" />
                      </div>
                      <div className="text-sm text-muted-foreground">Champion level</div>
                    </div>
                    <div className="text-2xl font-display font-bold text-chart-3">
                      25 tokens/kg
                    </div>
                  </div>
                </Card>
              </div>
            </div>

            <div className="flex flex-col gap-6">
              <Card className="p-8 text-center bg-gradient-to-br from-chart-3/10 to-chart-3/5 border-chart-3/20">
                <Coins className="w-16 h-16 text-chart-3 mx-auto mb-4" />
                <div className="text-5xl font-display font-bold text-chart-3 mb-2">
                  1000
                </div>
                <div className="text-muted-foreground mb-4">Average tokens per month</div>
                <div className="text-sm text-foreground/80">Based on 5kg monthly collection</div>
              </Card>

              <div className="grid grid-cols-2 gap-4">
                <Card className="p-6 text-center hover-elevate">
                  <TrendingUp className="w-8 h-8 text-chart-2 mx-auto mb-2" />
                  <div className="text-2xl font-display font-bold text-foreground mb-1">
                    50%
                  </div>
                  <div className="text-sm text-muted-foreground">Bonus for referrals</div>
                </Card>
                
                <Card className="p-6 text-center hover-elevate">
                  <MapPin className="w-8 h-8 text-primary mx-auto mb-2" />
                  <div className="text-2xl font-display font-bold text-foreground mb-1">
                    Free
                  </div>
                  <div className="text-sm text-muted-foreground">Pickup service</div>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Environmental Education Cards */}
      <section className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
              Why E-Waste Matters
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Understanding the impact of electronic waste on our planet
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="overflow-hidden border-t-4 border-t-destructive hover-elevate" data-testid="card-impact-problem">
              <div className="h-48 bg-gradient-to-br from-destructive/20 to-destructive/5 flex items-center justify-center">
                <div className="text-6xl">⚠️</div>
              </div>
              <div className="p-8">
                <h3 className="font-display text-2xl font-semibold text-foreground mb-4">
                  The Problem
                </h3>
                <ul className="space-y-3 text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-destructive mt-1">•</span>
                    <span>50 million tons of e-waste generated globally each year</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-destructive mt-1">•</span>
                    <span>Only 20% is properly recycled, rest ends up in landfills</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-destructive mt-1">•</span>
                    <span>Contains toxic materials like lead, mercury, and cadmium</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-destructive mt-1">•</span>
                    <span>Causes soil and water pollution affecting human health</span>
                  </li>
                </ul>
              </div>
            </Card>

            <Card className="overflow-hidden border-t-4 border-t-primary hover-elevate" data-testid="card-impact-solution">
              <div className="h-48 bg-gradient-to-br from-primary/20 to-chart-2/10 flex items-center justify-center">
                <div className="text-6xl">♻️</div>
              </div>
              <div className="p-8">
                <h3 className="font-display text-2xl font-semibold text-foreground mb-4">
                  The Solution
                </h3>
                <ul className="space-y-3 text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span>95% of e-waste materials can be recovered and reused</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span>Recycling saves energy and reduces carbon emissions</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span>Recovers valuable metals like gold, silver, and copper</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span>Creates jobs and supports circular economy</span>
                  </li>
                </ul>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Footer Section */}
      <section className="py-20 bg-gradient-to-br from-primary via-chart-1 to-chart-2 text-primary-foreground">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-6">
            Ready to Make a Difference?
          </h2>
          <p className="text-xl mb-8 opacity-90 leading-relaxed">
            Join thousands of users who are already earning rewards while protecting our planet. 
            Start your e-waste recycling journey today!
          </p>
          <Button 
            size="lg" 
            variant="secondary"
            className="text-lg px-8 py-6 min-h-14 bg-background text-foreground hover:bg-background/90"
            onClick={() => window.location.href = '/api/login'}
            data-testid="button-cta-start"
          >
            <Recycle className="w-5 h-5 mr-2" />
            Get Started Now
          </Button>
        </div>
      </section>

      <Footer />
    </div>
  );
}
