import React, { useState, useEffect, useMemo } from 'react';
import { Search, Plus, FileText, Barcode as BarcodeIcon, Edit2, Trash2 } from 'lucide-react';
import { AppDocument } from './types';
import { DocumentForm } from './components/DocumentForm';
import { StatusBadge } from './components/StatusBadge';
import { BarcodeViewer } from './components/BarcodeViewer';
import { format } from 'date-fns';

const STORAGE_KEY = 'doctracker_documents';

export default function App() {
  const [documents, setDocuments] = useState<AppDocument[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<AppDocument | null>(null);
  const [viewingBarcode, setViewingBarcode] = useState<string | null>(null);

  // Load from local storage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setDocuments(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse stored documents", e);
      }
    }
  }, []);

  // Save to local storage whenever documents change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(documents));
  }, [documents]);

  const handleSaveDoc = (doc: AppDocument) => {
    if (editingDoc) {
      setDocuments(prev => prev.map(d => d.id === doc.id ? doc : d));
    } else {
      setDocuments(prev => [doc, ...prev]);
    }
    setIsFormOpen(false);
    setEditingDoc(null);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('តើអ្នកពិតជាចង់លុបឯកសារនេះមែនទេ?')) {
      setDocuments(prev => prev.filter(d => d.id !== id));
    }
  };

  const handleEdit = (doc: AppDocument) => {
    setEditingDoc(doc);
    setIsFormOpen(true);
  };

  const filteredDocs = useMemo(() => {
    if (!searchQuery.trim()) return documents;
    
    const query = searchQuery.toLowerCase();
    return documents.filter(doc => 
      doc.barcode.toLowerCase().includes(query) ||
      doc.subject.toLowerCase().includes(query) ||
      doc.sender.toLowerCase().includes(query) ||
      doc.receiver.toLowerCase().includes(query)
    );
  }, [documents, searchQuery]);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 font-sans text-slate-900">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col print:hidden z-20 shrink-0">
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <h1 className="font-bold text-slate-800 text-lg leading-tight tracking-tight">DocTracker Pro</h1>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          <a href="#" className="flex items-center gap-3 px-4 py-3 bg-blue-50 text-blue-700 rounded-xl font-medium">
            <FileText className="w-5 h-5" />
            បញ្ជីឯកសារ
          </a>
          <a href="#" className="flex items-center gap-3 px-4 py-3 text-slate-600 hover:bg-slate-50 rounded-xl">
            <BarcodeIcon className="w-5 h-5" />
            ស្កេនបាកូដ
          </a>
        </nav>
        <div className="p-4 mt-auto">
          <div className="bg-slate-900 rounded-2xl p-4 text-white text-sm">
            <p className="opacity-70 mb-2 font-light">ប្រើប្រាស់ទំហំផ្ទុក</p>
            <div className="w-full bg-slate-700 h-1.5 rounded-full mb-2">
              <div className="bg-blue-400 h-full w-2/3 rounded-full"></div>
            </div>
            <p className="font-medium">12.4 GB នៃ 20 GB</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0 print:hidden z-10">
          <div className="relative w-96">
            <span className="absolute inset-y-0 left-3 flex items-center text-slate-400">
              <Search className="w-5 h-5" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ស្វែងរកតាមលេខបាកូដ ឬកម្មវត្ថុ..."
              className="w-full pl-10 pr-4 py-2 bg-slate-100 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            />
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                setEditingDoc(null);
                setIsFormOpen(true);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-5 w-5" />
              បន្ថែមឯកសារថ្មី
            </button>
            <div className="flex items-center gap-3 border-l border-slate-200 pl-4 ml-2">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-slate-800">អ្នកប្រើប្រាស់</p>
                <p className="text-xs text-slate-500">មន្ត្រីរដ្ឋបាល</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-blue-100 border-2 border-white shadow-sm flex items-center justify-center text-blue-600 font-bold shrink-0">
                US
              </div>
            </div>
          </div>
        </header>

        {/* Content Viewport */}
        <div className="flex-1 p-8 overflow-y-auto print:p-0">
          
          {/* Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 print:hidden">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-slate-500 text-sm font-medium mb-1">ឯកសារសរុប</p>
              <h3 className="text-2xl font-bold text-slate-800">{documents.length}</h3>
              <p className="text-xs text-emerald-600 mt-2 flex items-center gap-1 font-medium">
                កត់ត្រាក្នុងប្រព័ន្ធ
              </p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-slate-500 text-sm font-medium mb-1">កំពុងរង់ចាំ</p>
              <h3 className="text-2xl font-bold text-slate-800">{documents.filter(d => d.status === 'pending').length}</h3>
              <p className="text-xs text-orange-500 mt-2 font-medium">តម្រូវឱ្យពិនិត្យជាបន្ទាន់</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-slate-500 text-sm font-medium mb-1">បានបញ្ចប់</p>
              <h3 className="text-2xl font-bold text-slate-800">{documents.filter(d => d.status === 'completed').length}</h3>
              <p className="text-xs text-blue-600 mt-2 font-medium">ឯកសារដែលបានចាត់ចែងរួចរាល់</p>
            </div>
          </div>

          {/* Table Area */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col min-h-[400px] print:shadow-none print:border-none print:min-h-0">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between print:hidden">
              <h2 className="font-bold text-slate-800">បញ្ជីឯកសារថ្មីៗ</h2>
              <span className="text-sm font-medium text-slate-500">{filteredDocs.length} ឯកសារ</span>
            </div>
            <div className="flex-1 overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 sticky top-0 z-10">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">លេខបាកូដ</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">កម្មវត្ថុឯកសារ</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">កាលបរិច្ឆេទ</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">ស្ថានភាព</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right print:hidden">សកម្មភាព</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredDocs.length > 0 ? (
                    filteredDocs.map((doc) => (
                      <tr key={doc.id} className="hover:bg-slate-50 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-3">
                              <span className="text-sm font-mono font-medium text-slate-700 uppercase">{doc.barcode}</span>
                              <button
                                onClick={() => setViewingBarcode(doc.barcode)}
                                className="text-slate-400 hover:text-blue-600 transition-colors opacity-0 group-hover:opacity-100 print:hidden"
                                title="មើល Barcode"
                              >
                                <BarcodeIcon className="h-4 w-4" />
                              </button>
                            </div>
                            <div className="h-4 w-20 flex gap-px bg-slate-100 p-0.5 rounded opacity-70">
                              <div className="w-0.5 h-full bg-slate-900"></div>
                              <div className="w-1 h-full bg-slate-900"></div>
                              <div className="w-0.5 h-full bg-slate-900"></div>
                              <div className="w-2 h-full bg-slate-900"></div>
                              <div className="w-0.5 h-full bg-slate-900"></div>
                              <div className="w-1 h-full bg-slate-900"></div>
                              <div className="w-1.5 h-full bg-slate-900"></div>
                              <div className="w-0.5 h-full bg-slate-900"></div>
                              <div className="w-1 h-full bg-slate-900"></div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-slate-900 line-clamp-2">{doc.subject}</div>
                          {(doc.sender || doc.receiver) && (
                            <div className="text-xs text-slate-500 mt-1">
                              {doc.sender} <span className="mx-1">→</span> {doc.receiver}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600 whitespace-nowrap">
                          {format(new Date(doc.dateReceived), 'dd-MM-yyyy HH:mm')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <StatusBadge status={doc.status} />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right print:hidden">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleEdit(doc)}
                              className="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg transition-colors"
                              title="កែប្រែ"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(doc.id)}
                              className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg transition-colors"
                              title="លុប"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-16 text-center text-slate-500">
                        <div className="flex flex-col items-center justify-center gap-3">
                          <FileText className="h-10 w-10 text-slate-300" />
                          <p className="text-base font-medium text-slate-700">រកមិនឃើញឯកសារទេ</p>
                          <p className="text-sm">មិនមានទិន្នន័យដែលអ្នកកំពុងស្វែងរកឡើយ។</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Scanner Quick Access */}
          <div className="mt-8 flex flex-col sm:flex-row gap-6 items-center p-6 bg-blue-600 rounded-3xl text-white print:hidden">
            <div className="flex-1 text-center sm:text-left">
              <h4 className="text-lg font-bold">ចាប់ផ្តើមស្កេនឯកសាររហ័ស</h4>
              <p className="text-blue-100 text-sm mt-1">ដាក់បាកូដឱ្យចំកាមេរ៉ា ឬបញ្ចូលលេខកូដដោយផ្ទាល់</p>
            </div>
            <div className="flex gap-3 w-full sm:w-auto">
              <button 
                onClick={() => {
                  setEditingDoc(null);
                  setIsFormOpen(true);
                }}
                className="flex-1 sm:flex-none px-6 py-3 bg-white text-blue-600 font-bold rounded-xl shadow-lg hover:bg-blue-50 transition-all text-sm"
              >
                បញ្ចូលដោយដៃ
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Modals */}
      {isFormOpen && (
        <DocumentForm
          initialData={editingDoc}
          onSave={handleSaveDoc}
          onCancel={() => {
            setIsFormOpen(false);
            setEditingDoc(null);
          }}
        />
      )}

      {viewingBarcode && (
        <BarcodeViewer
          barcodeValue={viewingBarcode}
          onClose={() => setViewingBarcode(null)}
        />
      )}
    </div>
  );
}
