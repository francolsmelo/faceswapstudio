import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { WandSparkles, Play, Download, Share, Grid3X3, List, ArrowLeft, Filter, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

export default function Gallery() {
  const [viewMode, setViewMode] = useState("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();

  const { data: creations = [], isLoading } = useQuery({
    queryKey: ['/api/creations/my'],
    enabled: true,
  });

  const handleShare = (platform: string, creation: any) => {
    const shareUrl = window.location.origin;
    const shareText = `Check out my FaceSwap creation: ${creation.title}`;
    
    const urls: Record<string, string> = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`,
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
      tiktok: `https://www.tiktok.com/`,
      x: `https://x.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
    };

    if (urls[platform]) {
      window.open(urls[platform], '_blank', 'width=600,height=400');
    }
    
    toast({
      title: "Sharing",
      description: `Opening ${platform}...`,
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
                  Gallery
                </span>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4">Public Gallery</h1>
            <p className="text-gray-400">Explore amazing face swap creations from our community</p>
          </div>

          <div className="flex justify-between items-center mb-8">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search creations..."
                  className="pl-10 w-64 bg-gray-800 border-gray-700"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Button variant="outline" className="bg-gray-800 border-gray-700">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="icon"
                className={viewMode === "grid" ? "bg-gray-700" : "bg-gray-800"}
                onClick={() => setViewMode("grid")}
              >
                <Grid3X3 className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className={viewMode === "list" ? "bg-gray-700" : "bg-gray-800"}
                onClick={() => setViewMode("list")}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {Array(8).fill(0).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-square rounded-xl" />
                  <Skeleton className="h-4 w-full" />
                </div>
              ))}
            </div>
          ) : (creations as any[]).length === 0 ? (
            <Card className="glass-effect border-0">
              <CardContent className="p-12 text-center">
                <div className="text-gray-400">
                  <WandSparkles className="h-16 w-16 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">No creations yet</h3>
                  <p className="mb-4">Start creating amazing face swaps!</p>
                  <Link href="/">
                    <Button className="bg-gradient-to-r from-primary to-primary/80">
                      Start Creating
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {(creations as any[]).map((creation) => (
                <div
                  key={creation.id}
                  className="group relative bg-gray-800 rounded-xl overflow-hidden cursor-pointer hover:shadow-xl transition-all"
                >
                  <div className="aspect-square bg-gray-700 flex items-center justify-center">
                    {creation.processedImageUrl ? (
                      <img 
                        src={creation.processedImageUrl} 
                        alt={creation.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <WandSparkles className="h-12 w-12 text-gray-500" />
                    )}
                  </div>
                  <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="flex space-x-3">
                      <Button size="icon" className="bg-primary hover:bg-primary/80 rounded-full">
                        <Play className="h-4 w-4" />
                      </Button>
                      <Button size="icon" className="bg-secondary hover:bg-secondary/80 rounded-full">
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button 
                        size="icon" 
                        className="bg-accent hover:bg-accent/80 rounded-full"
                        onClick={() => handleShare('twitter', creation)}
                      >
                        <Share className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="p-3">
                    <p className="text-sm font-medium truncate">{creation.title}</p>
                    <p className="text-xs text-gray-400">{creation.status}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
