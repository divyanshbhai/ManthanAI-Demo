"use client";

import React, { useState } from "react";
import {
  SidebarProvider,
  Sidebar,
  SidebarInset,
  SidebarTrigger,
  SidebarHeader,
  SidebarContent,
} from "@/components/ui/sidebar";
import { KnowledgeBase } from "@/components/knowledge-base";
import { QueryInterface } from "@/components/query-interface";
import { ResultsDisplay } from "@/components/results-display";
import { ManthanAIIcon } from "@/components/icons";
import { handleQuery } from "@/app/actions";
import type { Document, QueryResult, UserRole } from "@/lib/types";
import { Badge } from "./ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { User, Shield } from "lucide-react";

const initialDocuments: Document[] = [
  { id: 'doc-1', name: 'Technical_Manual_v3.pdf', type: 'text', status: 'indexed' },
  { id: 'doc-2', name: 'Capacitor_Diagram.png', type: 'image', status: 'indexed' },
  { id: 'doc-3', name: 'Field_Report_Q3.docx', type: 'text', status: 'indexed' },
  { id: 'doc-4', name: 'Urgent_Maintenance_Log.wav', type: 'audio', status: 'indexed' },
];

const RoleSwitcher = ({
  role,
  setRole,
}: {
  role: UserRole;
  setRole: (role: UserRole) => void;
}) => {
  return (
    <div className="flex items-center gap-2">
      {role === "admin" ? <Shield className="h-5 w-5 text-primary" /> : <User className="h-5 w-5 text-primary" />}
      <Select value={role} onValueChange={(value) => setRole(value as UserRole)}>
        <SelectTrigger className="w-36 h-9">
          <SelectValue placeholder="Select role" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="admin">Admin</SelectItem>
          <SelectItem value="end-user">End User</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
};


export function ManthanAIApp() {
  const [documents, setDocuments] = useState<Document[]>(initialDocuments);
  const [results, setResults] = useState<QueryResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [userRole, setUserRole] = useState<UserRole>("admin");
  const { toast } = useToast();

  const onQuerySubmit = async (query: string) => {
    setIsLoading(true);
    setResults(null);
    const response = await handleQuery(query);
    if ("error" in response) {
      toast({
        variant: "destructive",
        title: "Query Failed",
        description: response.error,
      });
      setResults(null);
    } else {
      setResults(response);
    }
    setIsLoading(false);
  };
  
  const handleFileUpload = (files: FileList | null) => {
    if (!files) return;

    if (userRole !== 'admin') {
      toast({
        variant: 'destructive',
        title: 'Permission Denied',
        description: 'Only administrators can upload files.',
      });
      return;
    }

    const newDocuments: Document[] = Array.from(files).map(file => {
        const fileType = file.type.startsWith('image') ? 'image' : file.type.startsWith('audio') ? 'audio' : 'text';
        return {
            id: `doc-${Date.now()}-${Math.random()}`,
            name: file.name,
            type: fileType,
            status: 'indexed' as const
        };
    });
    
    setDocuments(prev => [...prev, ...newDocuments]);

    toast({
        title: "Files Ingested",
        description: `${files.length} file(s) have been successfully indexed.`,
      });
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <Sidebar variant="sidebar" collapsible="icon">
        <SidebarHeader className="h-16 flex items-center gap-2 p-4 border-b border-sidebar-border">
          <ManthanAIIcon className="h-8 w-8 text-primary" />
          <div className="flex flex-col">
            <h1 className="text-lg font-bold font-headline text-sidebar-foreground">
              ManthanAI
            </h1>
          </div>
        </SidebarHeader>
        <SidebarContent className="p-0">
          <KnowledgeBase documents={documents} onFileUpload={handleFileUpload} userRole={userRole} />
        </SidebarContent>
      </Sidebar>
      <SidebarInset className="bg-background">
        <header className="flex items-center justify-between h-16 px-6 border-b">
            <div className="flex items-center gap-2">
                <SidebarTrigger className="md:hidden" />
                <h2 className="text-xl font-semibold font-headline">AI Assistant</h2>
            </div>
            <div className="flex items-center gap-4">
              <RoleSwitcher role={userRole} setRole={setUserRole} />
              <Badge variant="outline" className="text-green-600 border-green-600/50">
                  <span className="relative flex h-2 w-2 mr-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                  </span>
                  Status: Offline & Secure
              </Badge>
            </div>
        </header>
        <main className="p-6 md:p-8">
          <div className="max-w-4xl mx-auto">
            <QueryInterface onQuerySubmit={onQuerySubmit} isLoading={isLoading} />
            <ResultsDisplay results={results} isLoading={isLoading} />
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
