import { Link } from "wouter";
import { WandSparkles, ArrowLeft, Play, Clock, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const tutorials = [
  {
    id: 1,
    title: "Getting Started with FaceSwap",
    description: "Learn the basics of creating your first celebrity face swap",
    duration: "5 min",
    level: "Beginner",
    thumbnail: null,
  },
  {
    id: 2,
    title: "Adding Dance Animations",
    description: "Make your face swaps come alive with dance moves",
    duration: "8 min",
    level: "Intermediate",
    thumbnail: null,
  },
  {
    id: 3,
    title: "Advanced Face Blending",
    description: "Master the art of seamless face blending for realistic results",
    duration: "12 min",
    level: "Advanced",
    thumbnail: null,
  },
  {
    id: 4,
    title: "Creating Talking Animations",
    description: "Learn how to lip-sync your face swaps with audio",
    duration: "10 min",
    level: "Intermediate",
    thumbnail: null,
  },
  {
    id: 5,
    title: "Sharing on Social Media",
    description: "Tips for sharing your creations on TikTok, Instagram, and more",
    duration: "6 min",
    level: "Beginner",
    thumbnail: null,
  },
  {
    id: 6,
    title: "Using Custom Photos",
    description: "How to use your own photos for the best results",
    duration: "7 min",
    level: "Beginner",
    thumbnail: null,
  },
];

export default function Tutorials() {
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
                  Tutorials
                </span>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4">Learn FaceSwap Studio</h1>
            <p className="text-gray-400">Master the art of face swapping with our step-by-step tutorials</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tutorials.map((tutorial) => (
              <Card key={tutorial.id} className="glass-effect border-0 hover:shadow-xl transition-all cursor-pointer">
                <CardContent className="p-0">
                  <div className="aspect-video bg-gray-800 rounded-t-xl flex items-center justify-center relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-t-xl" />
                    <Button size="icon" className="bg-primary hover:bg-primary/80 rounded-full z-10">
                      <Play className="h-6 w-6" />
                    </Button>
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="secondary" className="bg-gray-700">
                        {tutorial.level}
                      </Badge>
                      <div className="flex items-center text-sm text-gray-400">
                        <Clock className="h-4 w-4 mr-1" />
                        {tutorial.duration}
                      </div>
                    </div>
                    <h3 className="font-semibold mb-2">{tutorial.title}</h3>
                    <p className="text-sm text-gray-400">{tutorial.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
