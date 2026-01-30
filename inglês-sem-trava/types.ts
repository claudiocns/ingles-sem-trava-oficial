
export enum Sender {
  USER = 'user',
  BOT = 'bot',
}

export interface Message {
  id: number;
  text: string;
  sender: Sender;
  audioPromise?: Promise<AudioBuffer | null>;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: number;
  messages: Message[];
}
