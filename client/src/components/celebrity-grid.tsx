import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Star, Zap } from "lucide-react";

interface CelebrityGridProps {
  selectedCelebrity: string | null;
  onSelectCelebrity: (celebrityId: string) => void;
  searchQuery: string;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  onStartProcessing?: () => void;
}

const categories = [
  { id: "all", label: "All" },
  { id: "actors", label: "Actors" },
  { id: "musicians", label: "Musicians" },
  { id: "athletes", label: "Athletes" },
  { id: "influencers", label: "Influencers" }
];

export default function CelebrityGrid({ 
  selectedCelebrity, 
  onSelectCelebrity, 
  searchQuery, 
  selectedCategory,
  onCategoryChange,
  onStartProcessing
}: CelebrityGridProps) {
  const { data: celebs = [], isLoading } = useQuery({
    queryKey: ['/api/celebrities'],
    enabled: true,
  });

  const filteredCelebrities = (celebs as any[]).filter((celebrity: any) => {
    const matchesSearch = celebrity.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || celebrity.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex space-x-4 overflow-x-auto">
          {categories.map((category) => (
            <Skeleton key={category.id} className="h-10 w-20 rounded-full flex-shrink-0" />
          ))}
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
          {Array(12).fill(0).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="aspect-square rounded-lg" />
              <Skeleton className="h-4 w-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Category Tabs */}
      <div className="flex space-x-4 overflow-x-auto">
        {categories.map((category) => (
          <Button
            key={category.id}
            variant={selectedCategory === category.id ? "default" : "outline"}
            size="sm"
            className={`whitespace-nowrap ${
              selectedCategory === category.id 
                ? 'bg-gradient-to-r from-primary to-primary/80' 
                : 'bg-gray-800 hover:bg-gray-700'
            }`}
            onClick={() => onCategoryChange(category.id)}
          >
            {category.label}
          </Button>
        ))}
      </div>

      {/* Celebrity Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4 max-h-96 overflow-y-auto custom-scrollbar">
        {filteredCelebrities.map((celebrity: any) => (
          <div
            key={celebrity.id}
            className={`celebrity-card bg-gray-800 rounded-xl p-3 cursor-pointer transition-all duration-300 hover:bg-gray-700 ${
              selectedCelebrity === celebrity.id ? 'ring-2 ring-primary' : ''
            }`}
            onClick={() => onSelectCelebrity(celebrity.id)}
          >
            <img 
              src={celebrity.imageUrl} 
              alt={celebrity.name}
              className="w-full aspect-square object-cover rounded-lg mb-2"
              onError={(e) => {
                // Fallback to a placeholder if image fails to load
                const target = e.target as HTMLImageElement;
                target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(celebrity.name)}&size=300&background=4c5563&color=ffffff`;
              }}
            />
            <p className="text-xs text-center font-medium truncate">{celebrity.name}</p>
          </div>
        ))}
      </div>

      {filteredCelebrities.length === 0 && (
        <div className="text-center py-8 text-gray-400">
          <p>No celebrities found matching your criteria</p>
        </div>
      )}

      {/* Load More Button */}
      <div className="text-center space-y-4">
        <Button variant="outline" className="glass-effect hover:bg-white/20">
          <svg className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Load More Celebrities
        </Button>
        
        {selectedCelebrity && (
          <div>
            <Button 
              size="lg"
              className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold px-8 py-3"
              onClick={onStartProcessing}
            >
              <Zap className="h-5 w-5 mr-2" />
              Start Processing
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
