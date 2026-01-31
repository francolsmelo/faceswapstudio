import { Link } from "wouter";
import { WandSparkles, ArrowLeft, Check, Star, Zap, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

const plans = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Perfect for trying out FaceSwap",
    icon: Star,
    features: [
      "2 free face swaps",
      "Basic animations",
      "Standard quality (720p)",
      "Watermarked exports",
      "Community support",
    ],
    buttonText: "Get Started",
    popular: false,
  },
  {
    id: "pro",
    name: "Pro",
    price: "$9.99",
    period: "/month",
    description: "For creators who want more",
    icon: Zap,
    features: [
      "Unlimited face swaps",
      "All animations unlocked",
      "HD quality (1080p)",
      "No watermarks",
      "Priority support",
      "Early access to features",
    ],
    buttonText: "Subscribe Now",
    popular: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "$49.99",
    period: "/month",
    description: "For teams and businesses",
    icon: Crown,
    features: [
      "Everything in Pro",
      "4K quality exports",
      "Custom celebrity packs",
      "API access",
      "Dedicated support",
      "White-label options",
      "Analytics dashboard",
    ],
    buttonText: "Contact Sales",
    popular: false,
  },
];

export default function Pricing() {
  const { toast } = useToast();

  const handleSubscribe = (planId: string) => {
    toast({
      title: "Coming Soon",
      description: "Payment integration will be available soon. Stay tuned!",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <nav className="fixed top-0 w-full z-50 glass-effect">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link href="/">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <div className="flex items-center space-x-2">
                <WandSparkles className="h-6 w-6 text-primary" />
                <span className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  Pricing
                </span>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4">Simple, Transparent Pricing</h1>
            <p className="text-gray-400">Choose the plan that works best for you</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {plans.map((plan) => (
              <Card 
                key={plan.id} 
                className={`glass-effect border-0 relative ${plan.popular ? 'ring-2 ring-primary' : ''}`}
              >
                {plan.popular && (
                  <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary">
                    Most Popular
                  </Badge>
                )}
                <CardHeader className="text-center">
                  <div className={`w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center`}>
                    <plan.icon className="h-8 w-8 text-white" />
                  </div>
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                  <div className="mt-4">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    <span className="text-gray-400">{plan.period}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 mb-6">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-center">
                        <Check className="h-5 w-5 text-green-500 mr-2 flex-shrink-0" />
                        <span className="text-gray-300">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button 
                    className={`w-full ${plan.popular ? 'bg-gradient-to-r from-primary to-secondary' : 'bg-gray-700 hover:bg-gray-600'}`}
                    onClick={() => handleSubscribe(plan.id)}
                  >
                    {plan.buttonText}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-16 text-center">
            <h2 className="text-2xl font-bold mb-4">Accepted Payment Methods</h2>
            <div className="flex justify-center items-center space-x-8">
              <div className="flex flex-col items-center">
                <div className="w-16 h-10 bg-blue-600 rounded flex items-center justify-center text-white font-bold">
                  PayPal
                </div>
                <span className="text-sm text-gray-400 mt-2">PayPal</span>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-16 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded flex items-center justify-center">
                  <svg className="h-6 w-6 text-white" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z"/>
                  </svg>
                </div>
                <span className="text-sm text-gray-400 mt-2">Credit Card</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
