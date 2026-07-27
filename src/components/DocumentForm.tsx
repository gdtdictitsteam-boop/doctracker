import React, { useState, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { AppDocument, DocStatus } from '../types';
import { cn } from '../lib/utils';
import { X, Upload, Loader2 } from 'lucide-react';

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
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAnalyzing(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        // Extract just the base64 data part
        const base64Data = base64String.split(',')[1];
        
        try {
          const response = await fetch('/api/analyze-document', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              imageBase64: base64Data,
              mimeType: file.type,
            }),
          });
          
          if (!response.ok) {
            throw new Error('Failed to analyze document');
          }
          
          const data = await response.json();
          
          setFormData(prev => ({
            ...prev,
            barcode: data.barcode || prev.barcode,
            subject: data.subject || prev.subject,
            sender: data.sender || prev.sender,
            receiver: data.receiver || prev.receiver,
            notes: data.notes || prev.notes,
          }));
        } catch (error) {
          console.error("Error calling analyze API:", error);
          alert("មានបញ្ហាក្នុងការវិភាគរូបភាព (Failed to analyze image).");
        } finally {
          setIsAnalyzing(false);
          if (fileInputRef.current) {
            fileInputRef.current.value = '';
          }
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("Error reading file:", error);
      setIsAnalyzing(false);
    }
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
      <div className="w-full max-w-2xl rounded-xl bg-white shadow-2xl flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between border-b px-6 py-4 shrink-0">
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
        
        <div className="p-6 bg-slate-50 border-b shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-800">វិភាគដោយ AI (AI Analysis)</h3>
              <p className="text-xs text-slate-500 mt-1">បញ្ជូលរូបភាពឯកសារ ដើម្បីទាញយកទិន្នន័យដោយស្វ័យប្រវត្តិ</p>
            </div>
            <div>
              <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                ref={fileInputRef}
                onChange={handleImageUpload}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isAnalyzing}
                className="flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors font-medium text-sm disabled:opacity-50"
              >
                {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                {isAnalyzing ? 'កំពុងវិភាគ...' : 'ជ្រើសរើសរូបភាព'}
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-y-auto p-6">
          <form id="doc-form" onSubmit={handleSubmit}>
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
          </form>
        </div>
        
        <div className="px-6 py-4 border-t flex justify-end gap-3 bg-white shrink-0">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2.5 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
          >
            បោះបង់
          </button>
          <button
            type="submit"
            form="doc-form"
            className="px-6 py-2.5 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 shadow-sm transition-colors"
          >
            រក្សាទុក
          </button>
        </div>
      </div>
    </div>
  );
};
