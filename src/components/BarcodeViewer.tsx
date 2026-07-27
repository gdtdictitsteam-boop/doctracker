import React from 'react';
import Barcode from 'react-barcode';
import { X, Printer } from 'lucide-react';

interface BarcodeViewerProps {
  barcodeValue: string;
  onClose: () => void;
}

export const BarcodeViewer: React.FC<BarcodeViewerProps> = ({ barcodeValue, onClose }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm print:bg-white print:p-0 print:backdrop-blur-none">
      <div className="w-full max-w-sm rounded-xl bg-white shadow-2xl overflow-hidden print:shadow-none print:w-auto print:max-w-none">
        
        <div className="flex items-center justify-between border-b px-6 py-4 print:hidden">
          <h2 className="text-lg font-bold text-gray-800">
            បោះពុម្ព Barcode
          </h2>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-gray-500 hover:bg-gray-100 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <div className="p-8 flex flex-col items-center justify-center bg-gray-50 print:bg-white">
          <div className="bg-white p-4 rounded-xl shadow-sm border print:border-none print:shadow-none">
            <Barcode value={barcodeValue} format="CODE128" width={2} height={80} displayValue={true} />
          </div>
        </div>
        
        <div className="px-6 py-4 bg-white border-t flex justify-end gap-3 print:hidden">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border text-gray-700 font-medium hover:bg-gray-50 transition-colors"
          >
            បិទ
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 flex items-center gap-2 transition-colors"
          >
            <Printer className="h-4 w-4" />
            បោះពុម្ព
          </button>
        </div>
        
      </div>
    </div>
  );
};
