import { useState } from "react";
import { Play, Pause, Square, Maximize, Download, Image as ImageIcon, Share } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface PreviewDownloadProps {
  onDownloadComplete: () => void;
  processedImage?: string | null;
  isProcessing?: boolean;
}

export default function PreviewDownload({ onDownloadComplete, processedImage, isProcessing }: PreviewDownloadProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const { toast } = useToast();

  const handleDownload = async (format: string) => {
    if (!processedImage) {
      toast({
        title: "No image to download",
        description: "Please create a face swap first",
        variant: "destructive",
      });
      return;
    }

    setIsDownloading(true);
    
    try {
      const link = document.createElement('a');
      link.href = processedImage;
      link.download = `faceswap-creation.${format === 'GIF' ? 'gif' : 'png'}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      onDownloadComplete();
      toast({
        title: "Download complete",
        description: `Your ${format} has been saved to your Downloads folder`,
      });
    } catch (error) {
      toast({
        title: "Download failed",
        description: "Please try again",
        variant: "destructive",
      });
    } finally {
      setIsDownloading(false);
    }
  };

  const handleShare = (platform: string) => {
    const shareUrl = encodeURIComponent(window.location.origin);
    const shareText = encodeURIComponent("Check out my amazing FaceSwap creation!");
    
    const urls: Record<string, string> = {
      Facebook: `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}&quote=${shareText}`,
      Instagram: `https://www.instagram.com/`,
      TikTok: `https://www.tiktok.com/upload`,
      Twitter: `https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`,
      X: `https://x.com/intent/tweet?text=${shareText}&url=${shareUrl}`,
    };

    if (urls[platform]) {
      window.open(urls[platform], '_blank', 'width=600,height=400');
      toast({
        title: "Sharing",
        description: `Opening ${platform} to share your creation`,
      });
    }
  };

  return (
    <Card className="glass-effect border-0">
      <CardContent className="p-6">
        <h3 className="text-xl font-semibold mb-6 flex items-center">
          <svg className="h-5 w-5 mr-2 text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          Preview & Download
        </h3>
        
        {/* Preview Area */}
        <div className="bg-gray-800 rounded-xl p-4 mb-6">
          <div className="aspect-video bg-gray-700 rounded-lg flex items-center justify-center overflow-hidden">
            {isProcessing ? (
              <div className="text-center text-gray-400">
                <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary mx-auto mb-3"></div>
                <p className="font-medium">Processing your face swap...</p>
                <p className="text-sm">This may take a few moments</p>
              </div>
            ) : processedImage ? (
              <img 
                src={processedImage} 
                alt="Face swap result" 
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="text-center text-gray-400">
                <svg className="h-16 w-16 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                <p className="font-medium">Face Swap Preview</p>
                <p className="text-sm">Your creation will appear here</p>
              </div>
            )}
          </div>
          
          {/* Preview Controls */}
          <div className="flex justify-center items-center space-x-4 mt-4">
            <Button
              size="icon"
              variant="outline"
              className="rounded-full bg-gray-700 hover:bg-gray-600"
              onClick={() => setIsPlaying(!isPlaying)}
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>
            <Button
              size="icon"
              variant="outline"
              className="rounded-full bg-gray-700 hover:bg-gray-600"
            >
              <Square className="h-4 w-4" />
            </Button>
            <Button
              size="icon"
              variant="outline"
              className="rounded-full bg-gray-700 hover:bg-gray-600"
            >
              <Maximize className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Download Options */}
        <div className="space-y-3 mb-6">
          <Button 
            className="w-full bg-gradient-to-r from-secondary to-accent hover:shadow-lg transition-all"
            onClick={() => handleDownload('HD Video')}
            disabled={isDownloading}
          >
            {isDownloading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Downloading...
              </>
            ) : (
              <>
                <Download className="h-4 w-4 mr-2" />
                Download HD Photo
              </>
            )}
          </Button>
          
          <div className="grid grid-cols-2 gap-3">
            <Button 
              variant="outline" 
              className="glass-effect hover:bg-white/20 transition-all"
              onClick={() => handleDownload('GIF')}
            >
              <ImageIcon className="h-4 w-4 mr-2" />
              As GIF
            </Button>
            <Button 
              variant="outline" 
              className="glass-effect hover:bg-white/20 transition-all"
            >
              <Share className="h-4 w-4 mr-2" />
              Share
            </Button>
          </div>
        </div>

        {/* Social Sharing */}
        <div className="pt-6 border-t border-gray-700">
          <h4 className="font-medium mb-3">Share Your Creation</h4>
          <div className="grid grid-cols-5 gap-2">
            <Button
              className="bg-blue-600 hover:bg-blue-700 transition-colors"
              onClick={() => handleShare('Facebook')}
              title="Share on Facebook"
            >
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            </Button>
            <Button
              className="bg-black hover:bg-gray-800 transition-colors"
              onClick={() => handleShare('X')}
              title="Share on X"
            >
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
            </Button>
            <Button
              className="bg-blue-400 hover:bg-blue-500 transition-colors"
              onClick={() => handleShare('Twitter')}
              title="Share on Twitter"
            >
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
              </svg>
            </Button>
            <Button
              className="bg-black hover:bg-gray-800 transition-colors border border-gray-600"
              onClick={() => handleShare('TikTok')}
              title="Share on TikTok"
            >
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>
              </svg>
            </Button>
            <Button
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 transition-colors"
              onClick={() => handleShare('Instagram')}
              title="Share on Instagram"
            >
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
