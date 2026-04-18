import { api } from './api';

export interface ExtractedResult {
  name: string;
  amount: number;
}

export async function extractPokerResults(
  data: string,
  mimeType: string,
  isText: boolean = false
): Promise<ExtractedResult[]> {
  return api<ExtractedResult[]>('/api/extract', {
    method: 'POST',
    body: { data, mimeType, isText },
  });
}
