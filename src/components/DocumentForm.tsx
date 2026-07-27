import React, { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { AppDocument, DocStatus } from '../types';
import { cn } from '../lib/utils';
import { X } from 'lucide-react';

interface DocumentFormProps {
  initialData?: AppDocument | null;
  onSave: (doc: AppDocument) => void;
  onCancel: () => void;
}

export const DocumentForm: React.FC<DocumentFormProps> = ({
  initialData,
  onSave,
  onCancel,
}) => {
  const [formData, setFormData] = useState<Partial<AppDocument>>({
    barcode: '',
    subject: '',
    sender: '',
    receiver: '',
    status: 'pending',
    notes: '',
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      // Auto-generate barcode if new
      setFormData((prev) => ({
        ...prev,
        barcode: `DOC-${Math.floor(100000 + Math.random() * 900000)}`,
      }));
    }
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newDoc: AppDocument = {
      id: initialData?.id || uuidv4(),
      barcode: formData.barcode || `DOC-${Date.now()}`,
      subject: formData.subject || '',
      sender: formData.sender || '',
      receiver: formData.receiver || '',
      dateReceived: initialData?.dateReceived || new Date().toISOString(),
      status: (formData.status as DocStatus) || 'pending',
      notes: formData.notes || '',
    };
    
    onSave(newDoc);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="text-xl font-bold text-gray-800">
            {initialData ? 'កែប្រែឯកសារ' : 'បន្ថែមឯកសារថ្មី'}
          </h2>
          <button
            onClick={onCancel}
            className="rounded-full p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                លេខកូដ (Barcode) *
              </label>
              <input
                type="text"
                name="barcode"
                required
                value={formData.barcode}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                placeholder="ឧ. DOC-123456"
              />
            </div>
            
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                ស្ថានភាព (Status) *
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all bg-white"
              >
                <option value="pending">កំពុងរង់ចាំ (Pending)</option>
                <option value="processing">កំពុងដំណើរការ (Processing)</option>
                <option value="completed">បានបញ្ចប់ (Completed)</option>
              </select>
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="block text-sm font-medium text-gray-700">
                កម្មវត្ថុ (Subject/Objective) *
              </label>
              <input
                type="text"
                name="subject"
                required
                value={formData.subject}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                placeholder="សូមបញ្ចូលកម្មវត្ថុនៃឯកសារ"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                អ្នកផ្ញើ/ប្រភព (Sender)
              </label>
              <input
                type="text"
                name="sender"
                value={formData.sender}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                placeholder="ឈ្មោះអ្នកផ្ញើ"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                អ្នកទទួល (Receiver)
              </label>
              <input
                type="text"
                name="receiver"
                value={formData.receiver}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                placeholder="ឈ្មោះអ្នកទទួល"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="block text-sm font-medium text-gray-700">
                ចំណាំ (Notes)
              </label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows={3}
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all resize-none"
                placeholder="ព័ត៌មានបន្ថែម..."
              />
            </div>
          </div>
          
          <div className="mt-8 flex justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2.5 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
            >
              បោះបង់
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 shadow-sm transition-colors"
            >
              រក្សាទុក
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
