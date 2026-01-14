
import React from 'react';
import { Car } from '../types';
import { ChevronRight, Printer, AlertCircle, CreditCard, User, Phone } from 'lucide-react';

interface DuePaymentsProps {
  cars: Car[];
  onBack: () => void;
  onSettle: (carId: string, recordId: string) => void;
}

const DuePayments: React.FC<DuePaymentsProps> = ({ cars, onBack, onSettle }) => {
  // تجميع كافة السجلات غير المدفوعة
  const unpaidRecords = cars.flatMap(car => 
    car.records
      .filter(r => r.paymentStatus === 'unpaid')
      .map(r => ({ car, record: r }))
  ).sort((a, b) => new Date(b.record.date).getTime() - new Date(a.record.date).getTime());

  const totalDue = unpaidRecords.reduce((sum, item) => sum + item.record.totalCost, 0);

  return (
    <div className="max-w-6xl mx-auto pb-12 animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-8 no-print">
        <button onClick={onBack} className="flex items-center text-slate-500 font-bold hover:text-blue-600 transition-colors">
          <ChevronRight className="w-5 h-5 ml-1" /> العودة للرئيسية
        </button>
        <button onClick={() => window.print()} className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-black flex items-center gap-2 hover:bg-black transition-all shadow-xl">
          <Printer className="w-5 h-5" /> طباعة تقرير الذمم
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
        <div className="bg-red-600 p-8 text-white">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-black">قسم المحاسبة - كشف الذمم العام</h1>
              <p className="opacity-80 font-bold mt-1">جميع الفواتير المعلقة بانتظار التحصيل</p>
            </div>
            <div className="text-left bg-white/10 p-6 rounded-2xl border border-white/20">
              <span className="text-xs font-black uppercase block mb-1">إجمالي الذمم المعلقة</span>
              <span className="text-4xl font-black">{totalDue.toLocaleString()} <span className="text-sm">ر.س</span></span>
            </div>
          </div>
        </div>

        {unpaidRecords.length === 0 ? (
          <div className="p-20 text-center">
            <div className="bg-emerald-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-10 h-10 text-emerald-600" />
            </div>
            <h3 className="text-xl font-black text-slate-800">لا توجد ذمم معلقة!</h3>
            <p className="text-slate-500 font-medium">تم تحصيل جميع الفواتير بنجاح.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="p-5 font-black text-slate-600 text-sm">التاريخ</th>
                  <th className="p-5 font-black text-slate-600 text-sm">العميل</th>
                  <th className="p-5 font-black text-slate-600 text-sm">نوع الصيانة</th>
                  <th className="p-5 font-black text-slate-600 text-sm">المبلغ</th>
                  <th className="p-5 font-black text-slate-600 text-sm no-print">إجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {unpaidRecords.map((item, idx) => (
                  <tr key={idx} className="hover:bg-red-50/30 transition-colors">
                    <td className="p-5">
                      <span className="text-slate-500 font-bold text-sm">{new Date(item.record.date).toLocaleDateString('ar-SA')}</span>
                    </td>
                    <td className="p-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 shrink-0">
                          <User className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-black text-slate-900">{item.car.ownerName}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{item.car.plateNumber}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-5 font-bold text-slate-700">{item.record.maintenanceType}</td>
                    <td className="p-5 font-black text-red-600">{item.record.totalCost.toLocaleString()} ر.س</td>
                    <td className="p-5 no-print">
                      <button 
                        onClick={() => onSettle(item.car.plateNumber, item.record.id)}
                        className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-black hover:bg-emerald-700 flex items-center gap-2 shadow-lg shadow-emerald-100"
                      >
                        <CreditCard className="w-4 h-4" /> تحصيل نقدي
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DuePayments;
