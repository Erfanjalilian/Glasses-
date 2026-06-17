declare global {
  var _sessions: Map<string, {
    userId: number;
    phone: string;
    createdAt: string;
  }>;
}

export {};