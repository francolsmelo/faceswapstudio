import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { Star, WandSparkles, Users, Play, Upload, Camera, Folder, Filter, Plus, Brain, Bolt, Gem, Film, Cloud, FileHeart, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import FileUpload from "@/components/file-upload";
import CelebrityGrid from "@/components/celebrity-grid";
import AnimationControls from "@/components/animation-controls";
import ProcessingStatus from "@/components/processing-status";
import PreviewDownload from "@/components/preview-download";
import UserGallery from "@/components/user-gallery";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

const stepIndicators = [
  { icon: Upload, label: "Upload Photo", active: true },
  { icon: Users, label: "Choose Celebrity", active: false },
  { icon: WandSparkles, label: "Add Animation", active: false },
  { icon: Camera, label: "Download", active: false },
];

const features = [
  {
    icon: Brain,
    title: "AI Face Mapping",
    description: "Advanced neural networks ensure perfect face alignment and natural-looking swaps with 99% accuracy.",
    gradient: "from-primary to-secondary"
  },
  {
    icon: Bolt,
    title: "Lightning Fast",
    description: "Process your images in seconds with our optimized GPU-accelerated rendering pipeline.",
    gradient: "from-secondary to-accent"
  },
  {
    icon: Gem,
    title: "HD Quality",
    description: "Export your creations in stunning 4K resolution with professional-grade image enhancement.",
    gradient: "from-accent to-primary"
  },
  {
    icon: Film,
    title: "Animation Library",
    description: "Choose from 50+ pre-built animations including dance moves, gestures, and celebrity signatures.",
    gradient: "from-primary to-accent"
  },
  {
    icon: Cloud,
    title: "Cloud Storage",
    description: "All your creations are automatically saved and synced across all your devices securely.",
    gradient: "from-secondary to-primary"
  },
  {
    icon: FileHeart,
    title: "Easy Sharing",
    description: "Share directly to social media platforms or generate QR codes for instant sharing with friends.",
    gradient: "from-accent to-secondary"
  }
];

export default function Home() {
  const [, setLocation] = useLocation();
  const [selectedCelebrity, setSelectedCelebrity] = useState<string | null>(null);
  const [selectedAnimation, setSelectedAnimation] = useState<string | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [user, setUser] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const uploadRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    
    fetch("/api/admin/create-admin", { method: "POST" }).catch(() => {});
    fetch("/api/admin/seed-celebrities", { method: "POST" }).catch(() => {});
  }, []);

  const handleLogout = async () => {
    try {
      await apiRequest("POST", "/api/auth/logout", {});
      localStorage.removeItem("user");
      setUser(null);
      toast({ title: "Logged out successfully" });
    } catch (error) {
      localStorage.removeItem("user");
      setUser(null);
    }
  };

  const scrollToUpload = () => {
    uploadRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleTakePhoto = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.capture = 'user';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const formData = new FormData();
        formData.append('image', file);
        try {
          const response = await apiRequest('POST', '/api/upload', formData);
          const data = await response.json();
          setUploadedImage(data.imageUrl);
          toast({ title: "Photo captured!", description: "Your photo has been uploaded." });
        } catch (error) {
          toast({ title: "Upload failed", variant: "destructive" });
        }
      }
    };
    input.click();
  };

  const handleFromGallery = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const formData = new FormData();
        formData.append('image', file);
        try {
          const response = await apiRequest('POST', '/api/upload', formData);
          const data = await response.json();
          setUploadedImage(data.imageUrl);
          toast({ title: "Image selected!", description: "Your image has been uploaded." });
        } catch (error) {
          toast({ title: "Upload failed", variant: "destructive" });
        }
      }
    };
    input.click();
  };

  const updateStepStatus = (stepIndex: number) => {
    stepIndicators.forEach((step, index) => {
      step.active = index <= stepIndex;
    });
  };

  const handleStartProcessing = async () => {
    if (!uploadedImage) {
      toast({ title: "Please upload a photo first", variant: "destructive" });
      return;
    }
    if (!selectedCelebrity) {
      toast({ title: "Please select a celebrity", variant: "destructive" });
      return;
    }

    setIsProcessing(true);
    setProcessedImage(null);

    try {
      const response = await fetch('/api/faceswap/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userImageUrl: uploadedImage,
          celebrityName: selectedCelebrity,
          animationType: selectedAnimation,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setProcessedImage(data.processedImageUrl);
        updateStepStatus(3);
        toast({ title: "Face swap complete!", description: "Your creation is ready to download!" });
      } else {
        toast({ title: "Processing failed", description: data.message, variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to process face swap", variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 glass-effect">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <WandSparkles className="h-6 w-6 text-primary" />
              <span className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                FaceSwap Studio
              </span>
            </div>
            <div className="hidden md:flex items-center space-x-6">
              <Link href="/gallery" className="text-gray-300 hover:text-white transition-colors">Gallery</Link>
              <Link href="/tutorials" className="text-gray-300 hover:text-white transition-colors">Tutorials</Link>
              <Link href="/pricing" className="text-gray-300 hover:text-white transition-colors">Pricing</Link>
              {user ? (
                <div className="flex items-center space-x-3">
                  <span className="text-sm text-gray-300">
                    {user.username} {user.isPremium ? '(Premium)' : `(${2 - user.freeSwapsUsed} free swaps left)`}
                  </span>
                  <Button variant="outline" size="sm" onClick={handleLogout}>
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </Button>
                </div>
              ) : (
                <Link href="/login">
                  <Button className="bg-gradient-to-r from-primary to-primary/80">
                    <Users className="h-4 w-4 mr-2" />
                    Sign In
                  </Button>
                </Link>
              )}
            </div>
            <Button variant="ghost" className="md:hidden">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="animate-float mb-8">
            <Star className="h-16 w-16 text-accent mx-auto mb-4" />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
            Transform Your Photos with Celebrity Faces
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
            Create stunning face swaps with your favorite celebrities using advanced AI technology. Add animations, gestures, and bring your photos to life!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="bg-gradient-to-r from-primary to-primary/80 hover:shadow-xl transition-all transform hover:scale-105"
              onClick={scrollToUpload}
            >
              <Upload className="h-5 w-5 mr-2" />
              Start Creating
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="glass-effect hover:bg-white/20 transition-all"
            >
              <Play className="h-5 w-5 mr-2" />
              Watch Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Step Indicator */}
      <section className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-center">
            {stepIndicators.map((step, index) => (
              <div key={index} className="step-indicator flex flex-col items-center text-center flex-1">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 ${
                  step.active 
                    ? 'bg-gradient-to-r from-primary to-primary/80' 
                    : 'bg-gray-700'
                }`}>
                  <step.icon className={`h-5 w-5 ${step.active ? 'text-white' : 'text-gray-400'}`} />
                </div>
                <span className={`text-sm ${step.active ? 'text-white' : 'text-gray-400'}`}>
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Studio Interface */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Upload Area */}
            <div className="lg:col-span-1" ref={uploadRef}>
              <Card className="glass-effect border-0">
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold mb-4 flex items-center">
                    <Camera className="h-5 w-5 mr-2 text-primary" />
                    Upload Your Photo
                  </h3>
                  <FileUpload 
                    onUpload={(imageUrl) => {
                      setUploadedImage(imageUrl);
                      updateStepStatus(0);
                    }} 
                    uploadedImage={uploadedImage}
                  />
                  
                  <div className="space-y-3 mt-4">
                    <Button className="w-full bg-gradient-to-r from-primary to-primary/80" onClick={handleTakePhoto}>
                      <Camera className="h-4 w-4 mr-2" />
                      Take Photo
                    </Button>
                    <Button variant="outline" className="w-full glass-effect" onClick={handleFromGallery}>
                      <Folder className="h-4 w-4 mr-2" />
                      From Gallery
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Celebrity Selection */}
            <div className="lg:col-span-2">
              <Card className="glass-effect border-0">
                <CardContent className="p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-semibold flex items-center">
                      <Star className="h-5 w-5 mr-2 text-accent" />
                      Choose Celebrity
                    </h3>
                    <div className="flex items-center space-x-2">
                      <Input
                        placeholder="Search celebrities..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bg-gray-800 border-gray-700 focus:border-primary"
                      />
                      <Button variant="outline" size="icon" className="bg-gray-800 border-gray-700">
                        <Filter className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <CelebrityGrid
                    selectedCelebrity={selectedCelebrity}
                    onSelectCelebrity={(celebrity) => {
                      setSelectedCelebrity(celebrity);
                      updateStepStatus(1);
                    }}
                    searchQuery={searchQuery}
                    selectedCategory={selectedCategory}
                    onCategoryChange={setSelectedCategory}
                    onStartProcessing={handleStartProcessing}
                  />
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Animation Controls */}
      <AnimationControls
        selectedAnimation={selectedAnimation}
        onSelectAnimation={(animation) => {
          setSelectedAnimation(animation);
          updateStepStatus(2);
        }}
      />

      {/* Processing & Results */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <ProcessingStatus 
              isProcessing={isProcessing}
              isComplete={!!processedImage}
            />
            <PreviewDownload 
              onDownloadComplete={() => updateStepStatus(3)}
              processedImage={processedImage}
              isProcessing={isProcessing}
            />
          </div>
        </div>
      </section>

      {/* User Gallery */}
      <UserGallery />

      {/* Features Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Powerful Features</h2>
            <p className="text-gray-400">Everything you need to create amazing celebrity face swaps</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="glass-effect border-0 text-center">
                <CardContent className="p-6">
                  <div className={`w-16 h-16 bg-gradient-to-r ${feature.gradient} rounded-full flex items-center justify-center mx-auto mb-4`}>
                    <feature.icon className="h-8 w-8" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                  <p className="text-gray-400">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-16 px-4 sm:px-6 lg:px-8 border-t border-gray-800">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <WandSparkles className="h-6 w-6 text-primary" />
                <span className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  FaceSwap Studio
                </span>
              </div>
              <p className="text-gray-400 mb-4">
                Create amazing celebrity face swaps with advanced AI technology. Transform your photos and bring them to life with animations.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/>
                  </svg>
                </a>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-white transition-colors">API</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Tutorials</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 pt-8 mt-8 text-center text-gray-400">
            <p>&copy; 2024 FaceSwap Studio. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
