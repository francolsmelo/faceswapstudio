import { Music, Footprints, Hand, MessageCircle, Download, Play, Pause, Settings } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { animationEngine } from "@/lib/animation-engine";

interface AnimationControlsProps {
  selectedAnimation: string | null;
  onSelectAnimation: (animation: string) => void;
}

const animations = [
  {
    id: "dance",
    icon: Music,
    title: "Dance",
    description: "Make your celebrity dance to the beat",
    gradient: "from-primary to-secondary"
  },
  {
    id: "walk",
    icon: Footprints,
    title: "Walk",
    description: "Create walking animations",
    gradient: "from-secondary to-accent"
  },
  {
    id: "gesture",
    icon: Hand,
    title: "Gesture",
    description: "Add signature celebrity gestures",
    gradient: "from-accent to-primary"
  },
  {
    id: "talk",
    icon: MessageCircle,
    title: "Talk",
    description: "Lip-sync with celebrity voices",
    gradient: "from-primary to-accent"
  }
];

export default function AnimationControls({ selectedAnimation, onSelectAnimation }: AnimationControlsProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [animationSettings, setAnimationSettings] = useState({
    speed: 1,
    intensity: 0.8,
    loop: true
  });
  const [downloadReady, setDownloadReady] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const { toast } = useToast();

  const handleAnimationGeneration = async (imageUrl: string) => {
    if (!selectedAnimation) {
      toast({
        title: "No animation selected",
        description: "Please select an animation type first",
        variant: "destructive"
      });
      return;
    }

    setIsProcessing(true);
    setDownloadReady(false);

    try {
      const result = await animationEngine.applyAnimation(
        imageUrl,
        selectedAnimation,
        animationSettings
      );

      if (result.success && result.downloadUrl) {
        setDownloadUrl(result.downloadUrl);
        setDownloadReady(true);
        toast({
          title: "Animation generated successfully",
          description: "Your animated creation is ready for download",
        });
      } else {
        throw new Error(result.error || "Animation generation failed");
      }
    } catch (error) {
      console.error("Animation generation error:", error);
      toast({
        title: "Animation failed",
        description: "Unable to generate animation. Please try again with different settings.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (downloadUrl) {
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `animated-${selectedAnimation}-${Date.now()}.png`;
      link.click();
      
      toast({
        title: "Download started",
        description: "Your animated image sequence is downloading",
      });
    }
  };

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <Card className="glass-effect border-0">
          <CardContent className="p-6">
            <h3 className="text-xl font-semibold mb-6 flex items-center">
              <Settings className="h-5 w-5 mr-2 text-secondary" />
              Animation & Effects
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {animations.map((animation) => (
                <div
                  key={animation.id}
                  className={`bg-gray-800 rounded-xl p-4 text-center cursor-pointer hover:bg-gray-700 transition-all ${
                    selectedAnimation === animation.id ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => onSelectAnimation(animation.id)}
                >
                  <div className={`w-16 h-16 bg-gradient-to-r ${animation.gradient} rounded-full flex items-center justify-center mx-auto mb-3`}>
                    <animation.icon className="h-8 w-8" />
                  </div>
                  <h4 className="font-semibold mb-2">{animation.title}</h4>
                  <p className="text-sm text-gray-400">{animation.description}</p>
                </div>
              ))}
            </div>

            {/* Advanced Controls */}
            <div className="bg-gray-800 rounded-xl p-6">
              <h4 className="font-semibold mb-4">Advanced Settings</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Animation Speed</Label>
                  <Slider
                    defaultValue={[1]}
                    max={2}
                    min={0.5}
                    step={0.1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-400">
                    <span>Slow</span>
                    <span>Normal</span>
                    <span>Fast</span>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Face Blend Strength</Label>
                  <Slider
                    defaultValue={[85]}
                    max={100}
                    min={0}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-400">
                    <span>Subtle</span>
                    <span>Strong</span>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Quality</Label>
                  <Select defaultValue="1080p">
                    <SelectTrigger className="w-full bg-gray-700 border-gray-600">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="720p">HD (720p)</SelectItem>
                      <SelectItem value="1080p">Full HD (1080p)</SelectItem>
                      <SelectItem value="4k">4K (2160p)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
