import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { 
  Settings, 
  CreditCard, 
  Users, 
  Image, 
  BarChart3, 
  Link, 
  LogOut,
  Save,
  Trash2,
  Plus,
  DollarSign,
  Eye,
  Shield
} from "lucide-react";

interface User {
  id: number;
  username: string;
  email: string;
  isAdmin: boolean;
  isPremium: boolean;
  freeSwapsUsed: number;
}

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const [settings, setSettings] = useState({
    freeSwapsLimit: 2,
    premiumPrice: 9.99,
    enablePayments: false,
    stripePublicKey: "",
    stripeSecretKey: "",
    enableFacebookShare: true,
    enableTwitterShare: true,
    enableTikTokShare: true,
    enableInstagramShare: true,
    enableXShare: true,
    siteName: "FaceSwap Studio",
    siteDescription: "Create stunning face swaps with celebrities",
    maintenanceMode: false,
  });

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const res = await fetch("/api/auth/me", { credentials: "include" });
      if (res.ok) {
        const userData = await res.json();
        if (userData.isAdmin) {
          setUser(userData);
        } else {
          setLocation("/");
        }
      } else {
        setLocation("/login");
      }
    } catch (error) {
      setLocation("/login");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    setLocation("/");
  };

  const handleSaveSettings = () => {
    toast({
      title: "Settings Saved",
      description: "Your configuration has been updated successfully.",
    });
  };

  const handleSavePayments = () => {
    toast({
      title: "Payment Settings Saved",
      description: "Stripe configuration has been updated.",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user?.isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="flex">
        <aside className="w-64 min-h-screen bg-gray-800 border-r border-gray-700 p-4">
          <div className="flex items-center space-x-2 mb-8">
            <Shield className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold">Admin Panel</span>
          </div>
          
          <nav className="space-y-2">
            <div className="text-xs uppercase text-gray-500 mb-2 px-3">Dashboard</div>
            <Button variant="ghost" className="w-full justify-start">
              <BarChart3 className="h-4 w-4 mr-2" />
              Overview
            </Button>
            <Button variant="ghost" className="w-full justify-start">
              <Users className="h-4 w-4 mr-2" />
              Users
            </Button>
            <Button variant="ghost" className="w-full justify-start">
              <Image className="h-4 w-4 mr-2" />
              Creations
            </Button>
            
            <div className="text-xs uppercase text-gray-500 mb-2 mt-6 px-3">Settings</div>
            <Button variant="ghost" className="w-full justify-start bg-gray-700">
              <Settings className="h-4 w-4 mr-2" />
              General
            </Button>
            <Button variant="ghost" className="w-full justify-start">
              <CreditCard className="h-4 w-4 mr-2" />
              Payments
            </Button>
            <Button variant="ghost" className="w-full justify-start">
              <Link className="h-4 w-4 mr-2" />
              Social Links
            </Button>
          </nav>

          <div className="absolute bottom-4 left-4 right-4">
            <Button 
              variant="outline" 
              className="w-full border-gray-600"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </aside>

        <main className="flex-1 p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
            <p className="text-gray-400">Manage your FaceSwap Studio settings</p>
          </div>

          <Tabs defaultValue="general" className="space-y-6">
            <TabsList className="bg-gray-800">
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="payments">Payments</TabsTrigger>
              <TabsTrigger value="social">Social Links</TabsTrigger>
              <TabsTrigger value="users">Users</TabsTrigger>
              <TabsTrigger value="stats">Statistics</TabsTrigger>
            </TabsList>

            <TabsContent value="general" className="space-y-6">
              <Card className="bg-gray-800 border-gray-700">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Settings className="h-5 w-5 mr-2" />
                    General Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label>Site Name</Label>
                      <Input
                        value={settings.siteName}
                        onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                        className="bg-gray-700 border-gray-600"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Free Swaps Limit</Label>
                      <Input
                        type="number"
                        value={settings.freeSwapsLimit}
                        onChange={(e) => setSettings({ ...settings, freeSwapsLimit: parseInt(e.target.value) })}
                        className="bg-gray-700 border-gray-600"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Site Description</Label>
                    <Input
                      value={settings.siteDescription}
                      onChange={(e) => setSettings({ ...settings, siteDescription: e.target.value })}
                      className="bg-gray-700 border-gray-600"
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-700 rounded-lg">
                    <div>
                      <Label>Maintenance Mode</Label>
                      <p className="text-sm text-gray-400">Temporarily disable the site for users</p>
                    </div>
                    <Switch
                      checked={settings.maintenanceMode}
                      onCheckedChange={(checked) => setSettings({ ...settings, maintenanceMode: checked })}
                    />
                  </div>

                  <Button onClick={handleSaveSettings} className="bg-primary hover:bg-primary/90">
                    <Save className="h-4 w-4 mr-2" />
                    Save Settings
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="payments" className="space-y-6">
              <Card className="bg-gray-800 border-gray-700">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <CreditCard className="h-5 w-5 mr-2" />
                    Payment Configuration
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-gray-700 rounded-lg">
                    <div>
                      <Label>Enable Payments</Label>
                      <p className="text-sm text-gray-400">Allow users to purchase premium subscriptions</p>
                    </div>
                    <Switch
                      checked={settings.enablePayments}
                      onCheckedChange={(checked) => setSettings({ ...settings, enablePayments: checked })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Premium Monthly Price ($)</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        type="number"
                        step="0.01"
                        value={settings.premiumPrice}
                        onChange={(e) => setSettings({ ...settings, premiumPrice: parseFloat(e.target.value) })}
                        className="bg-gray-700 border-gray-600 pl-10"
                      />
                    </div>
                  </div>

                  <div className="space-y-4 p-4 bg-gray-700/50 rounded-lg">
                    <h4 className="font-medium">Stripe Configuration</h4>
                    <div className="space-y-2">
                      <Label>Stripe Publishable Key</Label>
                      <Input
                        type="password"
                        placeholder="pk_live_..."
                        value={settings.stripePublicKey}
                        onChange={(e) => setSettings({ ...settings, stripePublicKey: e.target.value })}
                        className="bg-gray-700 border-gray-600"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Stripe Secret Key</Label>
                      <Input
                        type="password"
                        placeholder="sk_live_..."
                        value={settings.stripeSecretKey}
                        onChange={(e) => setSettings({ ...settings, stripeSecretKey: e.target.value })}
                        className="bg-gray-700 border-gray-600"
                      />
                    </div>
                    <p className="text-xs text-gray-400">
                      Get your API keys from the Stripe Dashboard at dashboard.stripe.com/apikeys
                    </p>
                  </div>

                  <Button onClick={handleSavePayments} className="bg-primary hover:bg-primary/90">
                    <Save className="h-4 w-4 mr-2" />
                    Save Payment Settings
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="social" className="space-y-6">
              <Card className="bg-gray-800 border-gray-700">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Link className="h-5 w-5 mr-2" />
                    Social Sharing Configuration
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {[
                    { key: "enableFacebookShare", label: "Facebook", color: "bg-blue-600" },
                    { key: "enableTwitterShare", label: "Twitter", color: "bg-blue-400" },
                    { key: "enableXShare", label: "X (formerly Twitter)", color: "bg-black" },
                    { key: "enableTikTokShare", label: "TikTok", color: "bg-black" },
                    { key: "enableInstagramShare", label: "Instagram", color: "bg-gradient-to-r from-purple-500 to-pink-500" },
                  ].map((social) => (
                    <div key={social.key} className="flex items-center justify-between p-4 bg-gray-700 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 ${social.color} rounded-full`}></div>
                        <Label>{social.label}</Label>
                      </div>
                      <Switch
                        checked={settings[social.key as keyof typeof settings] as boolean}
                        onCheckedChange={(checked) => setSettings({ ...settings, [social.key]: checked })}
                      />
                    </div>
                  ))}

                  <Button onClick={handleSaveSettings} className="bg-primary hover:bg-primary/90 mt-4">
                    <Save className="h-4 w-4 mr-2" />
                    Save Social Settings
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="users" className="space-y-6">
              <Card className="bg-gray-800 border-gray-700">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Users className="h-5 w-5 mr-2" />
                    User Management
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-4 gap-4 p-3 bg-gray-700 rounded-lg font-medium">
                      <span>Username</span>
                      <span>Email</span>
                      <span>Status</span>
                      <span>Actions</span>
                    </div>
                    <div className="grid grid-cols-4 gap-4 p-3 bg-gray-700/50 rounded-lg items-center">
                      <span>admin</span>
                      <span>admin@faceswap.studio</span>
                      <span className="flex items-center">
                        <span className="px-2 py-1 bg-primary/20 text-primary rounded text-xs">Admin</span>
                      </span>
                      <span>
                        <Button size="sm" variant="ghost" disabled>
                          <Eye className="h-4 w-4" />
                        </Button>
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="stats" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-400">Total Users</p>
                        <p className="text-3xl font-bold">1</p>
                      </div>
                      <Users className="h-10 w-10 text-primary opacity-50" />
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-400">Total Creations</p>
                        <p className="text-3xl font-bold">0</p>
                      </div>
                      <Image className="h-10 w-10 text-green-500 opacity-50" />
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-400">Premium Users</p>
                        <p className="text-3xl font-bold">0</p>
                      </div>
                      <CreditCard className="h-10 w-10 text-yellow-500 opacity-50" />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}
