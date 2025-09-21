export type UserRole = "admin" | "end-user";

export type Document = {
  id: string;
  name: string;
  type: "text" | "image" | "audio";
  status: "indexed" | "processing" | "failed";
};

export type Citation = {
  id: string;
  sourceId: string;
  sourceType: "text" | "image" | "audio";
  details: string; // e.g., "Page 2, Line 15" or "0:32-0:45"
  preview: string; // text snippet, image url, or audio url
};

export type QueryResult = {
  answer: string;
  citations: Citation[];
  diagramUrl?: string;
};
