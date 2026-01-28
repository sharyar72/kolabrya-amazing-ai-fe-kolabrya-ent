export enum MessageAuthor {
  USER = "user",
  SERVER = "server",
}

export interface Message {
  author: MessageAuthor;
  content: string;
}
