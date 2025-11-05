"use client";

import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import type { SearchResult } from "./types";

interface SearchTabProps {
  onSearch: (query: string) => void;
  searchResults: SearchResult[];
  currentTime: number;
  onSeekToTimestamp: (timestamp: number) => void;
}

export function SearchTab({
  onSearch,
  searchResults,
  onSeekToTimestamp,
}: SearchTabProps) {
  const [searchQuery, setSearchQuery] = useState("");

  // Auto-search after user stops typing (debounced)
  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(searchQuery);
    }, 500); // Wait 500ms after user stops typing

    return () => clearTimeout(timer);
  }, [searchQuery, onSearch]);

  return (
    <div 
      className="relative rounded-xl"
      style={{
        border: '1px solid rgba(255, 255, 255, 0.3)',
        background: 'rgba(0, 0, 0, 0.3)',
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
      }}
    >
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/60" />
      <input
        type="text"
        placeholder="Search video..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="w-full pl-11 pr-4 py-3 bg-transparent text-white placeholder:text-white/50 outline-none text-sm"
      />
      {searchResults.length > 0 && (
        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-white/60">
          {searchResults.length} result{searchResults.length !== 1 ? 's' : ''}
        </div>
      )}
    </div>
  );
}

