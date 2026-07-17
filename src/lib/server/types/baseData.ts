export enum CreationSourceEnum {
  GUI = "gui",
  API = "api",
  N8N = "n8n",
}

export interface MainCollectionDocument {
  userId: string;
  title?: string;
  content?: string;
  createdAt: Date;
  updatedAt?: Date;
  creationSource?: CreationSourceEnum;
  [key: string]: unknown;
}

export interface ContactFormPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}
