"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Image, Loader2, Mic, Search } from "lucide-react";
import React from "react";

interface QueryInterfaceProps {
  onQuerySubmit: (query: string) => void;
  isLoading: boolean;
}

export function QueryInterface({ onQuerySubmit, isLoading }: QueryInterfaceProps) {
  const [query, setQuery] = React.useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!query.trim() || isLoading) return;
    onQuerySubmit(query);
  };

  return (
    <form onSubmit={handleSubmit} className="relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
      <Input
        placeholder="Ask a question about your documents, or search with an image or audio..."
        className="pl-10 pr-32 h-12 text-base rounded-full shadow-md"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        disabled={isLoading}
      />
      <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center space-x-1">
        <Button type="button" size="icon" variant="ghost" className="rounded-full" disabled={isLoading}>
          <Image className="h-5 w-5" />
          <span className="sr-only">Search by image</span>
        </Button>
        <Button type="button" size="icon" variant="ghost" className="rounded-full" disabled={isLoading}>
          <Mic className="h-5 w-5" />
          <span className="sr-only">Search by audio</span>
        </Button>
        <Button type="submit" size="icon" className="rounded-full bg-primary" disabled={isLoading}>
          {isLoading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <Search className="h-5 w-5" />
          )}
          <span className="sr-only">Submit query</span>
        </Button>
      </div>
    </form>
  );
}
