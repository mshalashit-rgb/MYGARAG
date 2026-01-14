
import React, { useState } from 'react';
import { Car } from '../types';
import { User, Phone, Car as CarIcon, Hash, Save, X } from 'lucide-react';

interface CarFormProps {
  initialData?: Partial<Car>;
  onSave: (car: Car) => void;
  onCancel: () => void;
}

const CarForm: React.FC<CarFormProps> = ({ initialData, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    plateNumber: initialData?.plateNumber || '',
    ownerName: initialData?.ownerName || '',
    ownerPhone: initialData?.ownerPhone || '',
    carModel: initialData?.carModel || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.plateNumber || !formData.ownerName) {
      alert("يرجى إكمال البيانات الأساسية");
      return;
    }
    onSave({
      id: formData.plateNumber,
      plateNumber: formData.plateNumber,
      ownerName: formData.ownerName,
      ownerPhone: formData.ownerPhone,
      carModel: formData.carModel,
      records: initialData?.records || [],
    });
  };

  const inputClasses = "w-full pr-11 pl-4 py-3.5 rounded-xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none font-medium text-base shadow-sm";
  const labelClasses = "block text-sm font-bold text-slate-700 mb-2 mr-1";
  const iconClasses = "absolute right-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 transition-colors group-focus-within:text-blue-600";

  return (
    <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-black text-slate-900">بيانات السيارة والعميل</h2>
          <p className="text-slate-500 text-sm mt-1">أدخل معلومات المالك والمركبة بدقة</p>
        </div>
        <button onClick={onCancel} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
          <X className="w-6 h-6" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="group">
          <label className={labelClasses}>رقم اللوحة</label>
          <div className="relative">
            <Hash className={iconClasses} />
            <input
              type="text"
              required
              className={inputClasses}
              placeholder="مثال: 1234 أ ب ج"
              value={formData.plateNumber}
              onChange={(e) => setFormData({ ...formData, plateNumber: e.target.value })}
            />
          </div>
        </div>

        <div className="group">
          <label className={labelClasses}>اسم العميل</label>
          <div className="relative">
            <User className={iconClasses} />
            <input
              type="text"
              required
              className={inputClasses}
              placeholder="الاسم الكامل لصاحب السيارة"
              value={formData.ownerName}
              onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
            />
          </div>
        </div>

        <div className="group">
          <label className={labelClasses}>رقم الهاتف</label>
          <div className="relative">
            <Phone className={iconClasses} />
            <input
              type="tel"
              className={inputClasses}
              dir="ltr"
              placeholder="05xxxxxxxx"
              value={formData.ownerPhone}
              onChange={(e) => setFormData({ ...formData, ownerPhone: e.target.value })}
            />
          </div>
        </div>

        <div className="group">
          <label className={labelClasses}>نوع السيارة وموديلها</label>
          <div className="relative">
            <CarIcon className={iconClasses} />
            <input
              type="text"
              className={inputClasses}
              placeholder="مثال: نيسان باترول 2024"
              value={formData.carModel}
              onChange={(e) => setFormData({ ...formData, carModel: e.target.value })}
            />
          </div>
        </div>

        <div className="pt-4">
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black text-lg hover:bg-blue-700 active:scale-[0.98] transition-all flex items-center justify-center gap-3 shadow-lg shadow-blue-200"
          >
            <Save className="w-6 h-6" /> حفظ البيانات
          </button>
        </div>
      </form>
    </div>
  );
};

export default CarForm;
