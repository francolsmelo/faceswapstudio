export interface Celebrity {
  id: string;
  name: string;
  category: string;
  imageUrl: string;
  isActive: boolean;
}

// Celebrity data with high-quality stock photos
export const celebrities: Celebrity[] = [
  // Actors
  {
    id: "leonardo-dicaprio",
    name: "L. DiCaprio",
    category: "actors",
    imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
    isActive: true
  },
  {
    id: "male-actor-1",
    name: "A. Jolie",
    category: "actors", 
    imageUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
    isActive: true
  },
  {
    id: "will-smith",
    name: "W. Smith",
    category: "actors",
    imageUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
    isActive: true
  },
  {
    id: "female-actor-1",
    name: "S. Johansson",
    category: "actors",
    imageUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
    isActive: true
  },
  {
    id: "robert-downey",
    name: "R. Downey Jr",
    category: "actors",
    imageUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
    isActive: true
  },
  {
    id: "jennifer-lawrence",
    name: "J. Lawrence",
    category: "actors",
    imageUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
    isActive: true
  },
  {
    id: "male-actor-2",
    name: "C. Hemsworth",
    category: "actors",
    imageUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
    isActive: true
  },
  {
    id: "female-actor-2",
    name: "E. Stone",
    category: "actors",
    imageUrl: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
    isActive: true
  },
  {
    id: "male-actor-3",
    name: "R. Reynolds",
    category: "actors",
    imageUrl: "https://images.unsplash.com/photo-1566492031773-4f4e44671d66?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
    isActive: true
  },
  {
    id: "female-actor-3",
    name: "M. Robbie",
    category: "actors",
    imageUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
    isActive: true
  },

  // Musicians
  {
    id: "michael-jackson",
    name: "M. Jackson",
    category: "musicians",
    imageUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
    isActive: true
  },
  {
    id: "beyonce",
    name: "Beyoncé",
    category: "musicians",
    imageUrl: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
    isActive: true
  },
  {
    id: "male-musician-1",
    name: "J. Timberlake",
    category: "musicians",
    imageUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
    isActive: true
  },
  {
    id: "female-musician-1",
    name: "T. Swift",
    category: "musicians",
    imageUrl: "https://images.unsplash.com/photo-1494790108755-2616b612b05b?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
    isActive: true
  },
  {
    id: "male-musician-2",
    name: "E. Sheeran",
    category: "musicians",
    imageUrl: "https://images.unsplash.com/photo-1507591064344-4c6ce005b128?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
    isActive: true
  },
  {
    id: "female-musician-2",
    name: "A. Grande",
    category: "musicians",
    imageUrl: "https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
    isActive: true
  },

  // Action Stars
  {
    id: "van-damme",
    name: "Van Damme",
    category: "actors",
    imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
    isActive: true
  },
  {
    id: "sydney-sweeney",
    name: "S. Sweeney",
    category: "actors",
    imageUrl: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
    isActive: true
  },
  {
    id: "the-rock",
    name: "The Rock",
    category: "actors",
    imageUrl: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
    isActive: true
  },
  {
    id: "bolo-yeung",
    name: "B. Yeung",
    category: "actors",
    imageUrl: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
    isActive: true
  },

  // Athletes
  {
    id: "athlete-1",
    name: "L. James",
    category: "athletes",
    imageUrl: "https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
    isActive: true
  },
  {
    id: "athlete-2",
    name: "S. Williams",
    category: "athletes",
    imageUrl: "https://images.unsplash.com/photo-1594736797933-d0401ba34928?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
    isActive: true
  },
  {
    id: "athlete-3",
    name: "C. Ronaldo",
    category: "athletes",
    imageUrl: "https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
    isActive: true
  },
  {
    id: "athlete-4",
    name: "M. Ali",
    category: "athletes",
    imageUrl: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
    isActive: true
  },

  // Influencers
  {
    id: "influencer-1",
    name: "K. Jenner",
    category: "influencers",
    imageUrl: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
    isActive: true
  },
  {
    id: "influencer-2",
    name: "J. Paul",
    category: "influencers",
    imageUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
    isActive: true
  },
  {
    id: "influencer-3",
    name: "C. D'Amelio",
    category: "influencers",
    imageUrl: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
    isActive: true
  },
  {
    id: "influencer-4",
    name: "MrBeast",
    category: "influencers",
    imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300",
    isActive: true
  }
];

export function getCelebrityById(id: string): Celebrity | undefined {
  return celebrities.find(celebrity => celebrity.id === id);
}

export function getCelebritiesByCategory(category: string): Celebrity[] {
  if (category === "all") return celebrities;
  return celebrities.filter(celebrity => celebrity.category === category);
}

export function searchCelebrities(query: string): Celebrity[] {
  return celebrities.filter(celebrity => 
    celebrity.name.toLowerCase().includes(query.toLowerCase()) ||
    celebrity.category.toLowerCase().includes(query.toLowerCase())
  );
}
