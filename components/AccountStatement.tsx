
import React from 'react';
import { Car } from '../types';
import { ChevronRight, Printer, DollarSign, CreditCard, AlertCircle, CheckCircle2 } from 'lucide-react';

interface AccountStatementProps {
  car: Car;
  onBack: () => void;
}

const AccountStatement: React.FC<AccountStatementProps> = ({ car, onBack }) => {
  const stats = car.records.reduce((acc, rec) => {
    acc.totalClaimed += rec.totalCost;
    if (rec.paymentStatus === 'paid') {
      acc.totalPaid += rec.totalCost;
    } else {
      acc.totalDue += rec.totalCost;
    }
    return acc;
  }, { totalClaimed: 0, totalPaid: 0, totalDue: 0 });

  return (
    <div className="max-w-4xl mx-auto pb-12 animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-8 no-print">
        <button onClick={onBack} className="flex items-center text-slate-500 font-bold hover:text-blue-600 transition-colors">
          <ChevronRight className="w-5 h-5 ml-1" /> العودة للتفاصيل
        </button>
        <button onClick={() => window.print()} className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-black flex items-center gap-2 hover:bg-black transition-all shadow-xl">
          <Printer className="w-5 h-5" /> طباعة كشف الحساب
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden print:border-0 print:shadow-none">
        {/* Header Section */}
        <div className="bg-slate-900 p-8 text-white">
          <h1 className="text-3xl font-black mb-2">كشف حساب عميل</h1>
          <div className="flex flex-wrap gap-6 mt-4 opacity-80">
            <div className="flex items-center gap-2"><span className="text-xs font-bold uppercase">العميل:</span> <span className="font-black">{car.ownerName}</span></div>
            <div className="flex items-center gap-2"><span className="text-xs font-bold uppercase">السيارة:</span> <span className="font-black">{car.carModel}</span></div>
            <div className="flex items-center gap-2"><span className="text-xs font-bold uppercase">اللوحة:</span> <span className="font-black font-mono">{car.plateNumber}</span></div>
          </div>
        </div>

        {/* Financial Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-8 bg-slate-50">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-slate-400 text-xs font-bold block mb-1">إجمالي المطالبات</span>
            <div className="text-2xl font-black text-slate-800">{stats.totalClaimed.toLocaleString()} <span className="text-xs">ر.س</span></div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-sm">
            <span className="text-emerald-500 text-xs font-bold block mb-1">إجمالي المدفوع</span>
            <div className="text-2xl font-black text-emerald-600">{stats.totalPaid.toLocaleString()} <span className="text-xs">ر.س</span></div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-red-100 shadow-sm relative overflow-hidden">
            <div className={`absolute top-0 right-0 p-2 ${stats.totalDue > 0 ? 'text-red-100' : 'text-emerald-100'}`}>
              {stats.totalDue > 0 ? <AlertCircle className="w-12 h-12" /> : <CheckCircle2 className="w-12 h-12" />}
            </div>
            <span className={`${stats.totalDue > 0 ? 'text-red-500' : 'text-emerald-500'} text-xs font-bold block mb-1`}>الرصيد المتبقي (ذمة)</span>
            <div className={`text-2xl font-black ${stats.totalDue > 0 ? 'text-red-600' : 'text-emerald-600'}`}>{stats.totalDue.toLocaleString()} <span className="text-xs">ر.س</span></div>
          </div>
        </div>

        {/* Ledger Table */}
        <div className="p-0 overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-slate-600 text-xs uppercase font-black">
                <th className="p-4">التاريخ</th>
                <th className="p-4">البيان (نوع الصيانة)</th>
                <th className="p-4 text-left">قيمة الفاتورة</th>
                <th className="p-4">حالة الدفع</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {car.records.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(record => (
                <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 text-sm font-bold text-slate-500">{new Date(record.date).toLocaleDateString('ar-SA')}</td>
                  <td className="p-4 font-black text-slate-800">{record.maintenanceType}</td>
                  <td className="p-4 text-left font-black text-slate-900">{record.totalCost.toLocaleString()} ر.س</td>
                  <td className="p-4">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${record.paymentStatus === 'paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                      {record.paymentStatus === 'paid' ? 'مدفوعة' : 'ذمة معلقة'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-8 bg-slate-50 text-center text-slate-400 text-xs font-bold border-t border-slate-200">
          هذا الكشف يعبر عن العمليات المسجلة حتى تاريخ {new Date().toLocaleDateString('ar-SA')}
        </div>
      </div>
    </div>
  );
};

export default AccountStatement;
