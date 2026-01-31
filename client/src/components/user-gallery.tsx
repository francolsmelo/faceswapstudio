import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Play, Download, Share, Plus, Grid3X3, List } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface Creation {
  id: number;
  title: string;
  thumbnail: string | null;
  createdAt: string;
  status: string;
}

const mockCreations: Creation[] = [
  {
    id: 1,
    title: "My Celebrity Creation",
    thumbnail: null,
    createdAt: "2 hours ago",
    status: "completed"
  },
  {
    id: 2,
    title: "Dance Video #2",
    thumbnail: null,
    createdAt: "1 day ago",
    status: "completed"
  },
  {
    id: 3,
    title: "Action Hero Swap",
    thumbnail: null,
    createdAt: "3 days ago",
    status: "completed"
  }
];

const categories = [
  { id: "recent", label: "Recent", active: true },
  { id: "favorites", label: "Favorites", active: false },
  { id: "shared", label: "Shared", active: false }
];

export default function UserGallery() {
  const [selectedCategory, setSelectedCategory] = useState("recent");
  const [viewMode, setViewMode] = useState("grid");

  const { data: creations = mockCreations, isLoading } = useQuery<Creation[]>({
    queryKey: ['/api/creations/user', 1],
    enabled: false,
  });

  if (isLoading) {
    return (
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <Skeleton className="h-8 w-64 mx-auto mb-4" />
            <Skeleton className="h-4 w-96 mx-auto" />
          </div>
          <Card className="glass-effect border-0">
            <CardContent className="p-6">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {Array(8).fill(0).map((_, i) => (
                  <div key={i} className="space-y-3">
                    <Skeleton className="aspect-square rounded-xl" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Your Creation Gallery</h2>
          <p className="text-gray-400">View and manage all your face swap creations</p>
        </div>
        
        <Card className="glass-effect border-0">
          <CardContent className="p-6">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center space-x-4">
                {categories.map((category) => (
                  <Button
                    key={category.id}
                    variant={selectedCategory === category.id ? "default" : "outline"}
                    size="sm"
                    className={`${
                      selectedCategory === category.id 
                        ? 'bg-gradient-to-r from-primary to-primary/80' 
                        : 'bg-gray-800 hover:bg-gray-700'
                    }`}
                    onClick={() => setSelectedCategory(category.id)}
                  >
                    {category.label}
                  </Button>
                ))}
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="icon"
                  className={`${viewMode === "grid" ? "bg-gray-700" : "bg-gray-800 hover:bg-gray-700"}`}
                  onClick={() => setViewMode("grid")}
                >
                  <Grid3X3 className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className={`${viewMode === "list" ? "bg-gray-700" : "bg-gray-800 hover:bg-gray-700"}`}
                  onClick={() => setViewMode("list")}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {/* Gallery Items */}
              {creations.map((creation) => (
                <div
                  key={creation.id}
                  className="group relative bg-gray-800 rounded-xl overflow-hidden cursor-pointer hover:shadow-xl transition-all"
                >
                  <div className="aspect-square bg-gray-700 flex items-center justify-center">
                    {creation.thumbnail ? (
                      <img 
                        src={creation.thumbnail} 
                        alt={creation.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <svg className="h-12 w-12 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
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
                      <Button size="icon" className="bg-accent hover:bg-accent/80 rounded-full">
                        <Share className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="p-3">
                    <p className="text-sm font-medium truncate">{creation.title}</p>
                    <p className="text-xs text-gray-400">{creation.createdAt}</p>
                  </div>
                </div>
              ))}

              {/* Add New Creation Card */}
              <div className="aspect-square bg-gray-800 rounded-xl border-2 border-dashed border-gray-600 flex flex-col items-center justify-center cursor-pointer hover:border-primary hover:bg-gray-700 transition-all">
                <Plus className="h-12 w-12 text-gray-500 mb-2" />
                <p className="text-sm text-gray-400">Create New</p>
              </div>
            </div>

            {creations.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <svg className="h-16 w-16 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                  <p className="text-lg font-medium">No creations yet</p>
                  <p>Start creating your first face swap above</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
