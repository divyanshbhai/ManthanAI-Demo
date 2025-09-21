"use client";

import type { QueryResult, Citation } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { FileText, FileImage, FileAudio, PlayCircle, Library, SlidersHorizontal } from "lucide-react";
import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

const CitationPopover = ({ text, citation }: { text: string; citation?: Citation }) => {
  if (!citation) {
    return <span>{text}</span>;
  }

  const renderContent = () => {
    switch (citation.sourceType) {
      case "image":
        return (
          <div className="space-y-2">
            <p className="font-semibold text-sm">Image Source</p>
            <Image
              src={citation.preview}
              alt={citation.details}
              width={300}
              height={200}
              className="rounded-md border"
              data-ai-hint="technical diagram"
            />
            <p className="text-xs text-muted-foreground">{citation.details}</p>
          </div>
        );
      case "audio":
        return (
          <div className="space-y-3">
            <p className="font-semibold text-sm">Audio Source</p>
            <div className="flex items-center gap-3">
                <Button variant="outline" size="icon">
                    <PlayCircle className="h-5 w-5" />
                </Button>
                <div className="flex-1 space-y-1">
                    <p className="text-xs font-medium">{citation.sourceId}</p>
                    <p className="text-xs text-muted-foreground">{citation.details}</p>
                </div>
            </div>
          </div>
        );
      default:
        return (
          <div className="space-y-2">
            <p className="font-semibold text-sm">Text Source</p>
            <p className="text-xs text-muted-foreground">{citation.details}</p>
            <blockquote className="mt-2 border-l-2 pl-3 text-sm italic">
              "{citation.preview}"
            </blockquote>
          </div>
        );
    }
  };
  
  const iconMap = {
    text: <FileText className="inline-block h-3 w-3 mr-0.5" />,
    image: <FileImage className="inline-block h-3 w-3 mr-0.5" />,
    audio: <FileAudio className="inline-block h-3 w-3 mr-0.5" />,
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <span className="text-primary font-semibold cursor-pointer hover:underline transition-all">
          {iconMap[citation.sourceType]}{text}
        </span>
      </PopoverTrigger>
      <PopoverContent className="w-80 shadow-xl" align="start">
        {renderContent()}
      </PopoverContent>
    </Popover>
  );
};

const parseAnswer = (answer: string, citations: Citation[]) => {
  const citationMap = new Map<string, Citation>();
  citations.forEach(c => {
    const match = c.details.match(/(\[.+?\]|[^,]+)/);
    if(match){
        const key = c.sourceId.replace(' ', '');
        citationMap.set(key, c);
    }
  });
  
  const regex = /\[(.+?)\]/g;

  const parts = answer.split(regex);

  return parts.map((part, index) => {
    if (index % 2 === 1) { // It's a citation
      const citationKey = part.split('†')[0].replace(' ', '');
      const citation = citationMap.get(citationKey);
      return <CitationPopover key={index} text={`[${part}]`} citation={citation} />;
    }
    return part;
  });
};

export function ResultsDisplay({ results, isLoading }: { results: QueryResult | null; isLoading: boolean }) {
  if (isLoading) {
    return (
      <Card className="mt-6 shadow-md">
        <CardHeader>
          <Skeleton className="h-8 w-1/3" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
        </CardContent>
      </Card>
    );
  }

  if (!results) {
    return (
        <div className="text-center py-20">
            <Library className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium">Your knowledge awaits</h3>
            <p className="mt-1 text-sm text-muted-foreground">
                Ask a question, or search with an image or audio file to begin.
            </p>
        </div>
    );
  }

  return (
    <Card className="mt-6 shadow-md animate-in fade-in-50 duration-500">
      <CardHeader>
        <CardTitle className="text-xl">Generated Answer</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="prose prose-sm max-w-none text-foreground/90 leading-relaxed">
            <p>{parseAnswer(results.answer, results.citations)}</p>
        </div>
      </CardContent>
    </Card>
  );
}
