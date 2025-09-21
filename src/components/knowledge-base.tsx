"use client";

import type { Document, UserRole } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileAudio, FileImage, FileText, Upload, ShieldCheck } from "lucide-react";
import React from "react";

const iconMap = {
  text: <FileText className="h-5 w-5 text-muted-foreground" />,
  image: <FileImage className="h-5 w-5 text-muted-foreground" />,
  audio: <FileAudio className="h-5 w-5 text-muted-foreground" />,
};

export function KnowledgeBase({
  documents,
  onFileUpload,
  userRole,
}: {
  documents: Document[];
  onFileUpload: (files: FileList | null) => void;
  userRole: UserRole;
}) {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col h-full">
      <CardHeader className="p-4">
        <CardTitle className="text-lg">Knowledge Base</CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-0 flex-grow overflow-y-auto">
        <div className="space-y-2">
          {documents.map((doc) => (
            <div key={doc.id} className="flex items-center space-x-3 p-2 rounded-md hover:bg-sidebar-accent/20">
              {iconMap[doc.type]}
              <span className="text-sm font-medium truncate flex-1">{doc.name}</span>
              <span className="text-xs text-green-400 capitalize bg-green-400/10 px-2 py-1 rounded-full">
                {doc.status}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
      {userRole === "admin" && (
        <div className="p-4 border-t border-sidebar-border mt-auto">
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => onFileUpload(e.target.files)}
            className="hidden"
            multiple
            accept=".pdf,.docx,.jpeg,.jpg,.png,.mp3,.wav"
          />
          <Button className="w-full" onClick={handleUploadClick}>
            <Upload className="mr-2 h-4 w-4" />
            Ingest Files
          </Button>
        </div>
      )}
      {userRole === "end-user" && (
        <div className="p-4 border-t border-sidebar-border mt-auto text-center text-sidebar-foreground/70 text-sm">
          <ShieldCheck className="h-5 w-5 mx-auto mb-2" />
          <p>Read-only access. Contact an administrator to manage files.</p>
        </div>
      )}
    </div>
  );
}
