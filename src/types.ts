export type DocStatus = 'pending' | 'processing' | 'completed';

export interface AppDocument {
  id: string;
  barcode: string;
  subject: string;
  sender: string;
  receiver: string;
  dateReceived: string;
  status: DocStatus;
  notes?: string;
}
