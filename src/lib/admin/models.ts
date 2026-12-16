export type ContentKind = "page" | "blog";
export type ContentStatus = "published" | "draft" | "archived";

export type ContentRecord = {
  _id: string;
  kind: ContentKind;
  slug: string;
  routeKey?: string | string[];
  status: ContentStatus;
  fields: Record<string, string>;
  updatedAt?: Date;
};

export type Submission = {
  name: string;
  email: string;
  phone: string;
  message: string;
  status: string;
  notes: string;
  notesHtml?: string;
  createdAt: Date;
  company?: string;
  category?: string;
  product?: string;
  address?: string;
  source?: string;
  formType?: string;
  position?: string;
  resume?: string;
  resumeName?: string;
};

export const inquiryStatuses = ["unread", "read", "replied", "archived"];
export const applicationStatuses = ["pending", "reviewed", "shortlisted", "rejected"];
