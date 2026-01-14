
import React, { useState, useMemo } from 'react';
import { ServiceRecord, PartDetail } from '../types';
import { Calendar, Gauge, Wrench, Settings, FileText, Plus, X, Save, DollarSign, CreditCard, Clock, CheckCircle2, AlertCircle } from 'lucide-react';

interface ServiceRecordFormProps {
  onSave: (record: ServiceRecord) => void;
  onCancel: () => void;
}

const ServiceRecordForm: React.FC<ServiceRecordFormProps> = ({ onSave, onCancel }) => {
  const [formData, setFormData] = useState<Partial<ServiceRecord>>({
    date: new Date().toISOString().split('T')[0],
    odometer: undefined,
    maintenanceType: '',
    partsReplaced: [],
    laborCost: 0,
    notes: '',
    nextServiceDate: '',
    nextServiceOdometer: undefined,
  });

  const [showPaymentSelection, setShowPaymentSelection] = useState(false);
  const [partName, setPartName] = useState('');
  const [partPrice, setPartPrice] = useState<string>('');

  const addPart = () => {
    if (partName.trim()) {
      const price = parseFloat(partPrice) || 0;
      setFormData(prev => ({
        ...prev,
        partsReplaced: [...(prev.partsReplaced || []), { name: partName.trim(), price }]
      }));
      setPartName('');
      setPartPrice('');
    }
  };

  const removePart = (index: number) => {
    setFormData(prev => ({
      ...prev,
      partsReplaced: prev.partsReplaced?.filter((_, i) => i !== index)
    }));
  };

  const partsTotal = useMemo(() => {
    return (formData.partsReplaced || []).reduce((sum, p) => sum + p.price, 0);
  }, [formData.partsReplaced]);

  const grandTotal = useMemo(() => {
    return partsTotal + (formData.laborCost || 0);
  }, [partsTotal, formData.laborCost]);

  const handleInitialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.maintenanceType || !formData.odometer) {
      alert("يرجى إكمال البيانات الأساسية (نوع الصيانة والعداد)");
      return;
    }
    setShowPaymentSelection(true);
  };

  const finalizeSave = (status: 'paid' | 'unpaid') => {
    onSave({
      id: Date.now().toString(),
      date: formData.date || '',
      odometer: Number(formData.odometer) || 0,
      maintenanceType: formData.maintenanceType || '',
      partsReplaced: formData.partsReplaced || [],
      laborCost: formData.laborCost || 0,
      totalCost: grandTotal,
      notes: formData.notes || '',
      nextServiceDate: formData.nextServiceDate,
      nextServiceOdometer: formData.nextServiceOdometer ? Number(formData.nextServiceOdometer) : undefined,
      paymentStatus: status,
      paymentDate: status === 'paid' ? new Date().toISOString().split('T')[0] : undefined,
    });
  };

  const inputClasses = "w-full pr-11 pl-4 py-3.5 rounded-xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium text-base shadow-sm";
  const labelClasses = "block text-sm font-bold text-slate-700 mb-2 mr-1";
  const iconClasses = "absolute right-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-blue-600 transition-colors";

  return (
    <div className="relative">
      <div className={`bg-white rounded-3xl p-8 shadow-xl border border-slate-100 max-w-2xl mx-auto transition-all ${showPaymentSelection ? 'blur-sm pointer-events-none scale-95 opacity-50' : 'scale-100 opacity-100'}`}>
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-black text-slate-900">إضافة سجل صيانة</h2>
            <p className="text-slate-500 text-sm mt-1">أدخل تفاصيل العمل المنجز وقطع الغيار</p>
          </div>
          <button onClick={onCancel} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleInitialSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="group">
              <label className={labelClasses}>تاريخ الصيانة</label>
              <div className="relative">
                <Calendar className={iconClasses} />
                <input type="date" required className={inputClasses} value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} />
              </div>
            </div>
            <div className="group">
              <label className={labelClasses}>قراءة العداد (كم)</label>
              <div className="relative">
                <Gauge className={iconClasses} />
                <input type="number" required className={inputClasses} placeholder="0" value={formData.odometer || ''} onChange={(e) => setFormData({ ...formData, odometer: Number(e.target.value) })} />
              </div>
            </div>
          </div>

          <div className="group">
            <label className={labelClasses}>نوع الصيانة</label>
            <div className="relative">
              <Wrench className={iconClasses} />
              <input type="text" required className={inputClasses} placeholder="مثال: تغيير زيت وفلتر" value={formData.maintenanceType} onChange={(e) => setFormData({ ...formData, maintenanceType: e.target.value })} />
            </div>
          </div>

          <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 space-y-4">
            <label className={labelClasses}>قطع الغيار والأسعار</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <div className="relative group">
                <Settings className={iconClasses} />
                <input type="text" className={inputClasses} placeholder="اسم القطعة" value={partName} onChange={(e) => setPartName(e.target.value)} />
              </div>
              <div className="flex gap-2">
                <div className="relative flex-1 group">
                  <DollarSign className={iconClasses} />
                  <input type="number" className={inputClasses} placeholder="السعر" value={partPrice} onChange={(e) => setPartPrice(e.target.value)} />
                </div>
                <button type="button" onClick={addPart} className="bg-blue-600 text-white px-5 rounded-xl hover:bg-blue-700 transition-colors">
                  <Plus className="w-6 h-6" />
                </button>
              </div>
            </div>
            {formData.partsReplaced && formData.partsReplaced.length > 0 && (
              <div className="space-y-2 mt-4">
                {formData.partsReplaced.map((part, index) => (
                  <div key={index} className="flex justify-between items-center bg-white p-3 rounded-xl border border-slate-200">
                    <span className="font-bold text-slate-800">{part.name} - {part.price} ر.س</span>
                    <button type="button" onClick={() => removePart(index)} className="text-red-400"><X className="w-5 h-5" /></button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="group">
            <label className={labelClasses}>أجور اليد (ر.س)</label>
            <div className="relative">
              <DollarSign className={iconClasses} />
              <input type="number" className={inputClasses} placeholder="0" value={formData.laborCost || ''} onChange={(e) => setFormData({ ...formData, laborCost: Number(e.target.value) })} />
            </div>
          </div>

          <div className="bg-blue-900 text-white p-6 rounded-3xl flex justify-between items-center shadow-lg">
             <span className="text-lg font-bold opacity-80">المجموع المستحق:</span>
             <span className="text-3xl font-black">{grandTotal.toLocaleString()} ر.س</span>
          </div>

          <button type="submit" className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-xl hover:bg-black transition-all flex items-center justify-center gap-3">
            <Save className="w-6 h-6" /> حفظ الفاتورة والمحاسبة
          </button>
        </form>
      </div>

      {/* Payment Selection Overlay (Modal) */}
      {showPaymentSelection && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white rounded-[2.5rem] p-8 shadow-2xl max-w-md w-full border border-slate-100 animate-in zoom-in-95 duration-300">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <DollarSign className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-2xl font-black text-slate-900">تأكيد عملية الدفع</h3>
              <p className="text-slate-500 font-bold mt-2">اختر حالة السداد لهذه الفاتورة لإتمام الحفظ</p>
            </div>

            <div className="bg-slate-50 p-6 rounded-3xl mb-8 flex justify-between items-center">
              <span className="font-bold text-slate-500">إجمالي الفاتورة:</span>
              <span className="text-2xl font-black text-slate-900">{grandTotal.toLocaleString()} ر.س</span>
            </div>

            <div className="space-y-3">
              <button 
                onClick={() => finalizeSave('paid')}
                className="w-full group flex items-center justify-between p-5 bg-emerald-600 text-white rounded-2xl font-black hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
              >
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-6 h-6" />
                  <div className="text-right">
                    <span className="block">تم التحصيل (نقدي)</span>
                    <span className="text-[10px] opacity-70 font-bold">إغلاق الفاتورة كمدفوعة بالكامل</span>
                  </div>
                </div>
              </button>

              <button 
                onClick={() => finalizeSave('unpaid')}
                className="w-full group flex items-center justify-between p-5 bg-red-600 text-white rounded-2xl font-black hover:bg-red-700 transition-all shadow-lg shadow-red-100"
              >
                <div className="flex items-center gap-3">
                  <Clock className="w-6 h-6" />
                  <div className="text-right">
                    <span className="block">ذمة معلقة (أجل)</span>
                    <span className="text-[10px] opacity-70 font-bold">تسجيل الفاتورة في حساب ذمم العميل</span>
                  </div>
                </div>
              </button>

              <button 
                onClick={() => setShowPaymentSelection(false)}
                className="w-full p-4 text-slate-400 font-bold hover:text-slate-600 transition-colors"
              >
                إلغاء والعودة للتعديل
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ServiceRecordForm;
