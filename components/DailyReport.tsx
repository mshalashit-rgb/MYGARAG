
import React, { useState, useMemo } from 'react';
import { Car, ServiceRecord } from '../types';
import { Printer, Calendar, Hash, User, ChevronRight, LayoutDashboard, FileText } from 'lucide-react';

interface DailyReportProps {
  cars: Car[];
  onBack: () => void;
}

const DailyReport: React.FC<DailyReportProps> = ({ cars, onBack }) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const reportData = useMemo(() => {
    const records: { car: Car; record: ServiceRecord }[] = [];
    cars.forEach(car => {
      car.records.forEach(record => {
        if (record.date === selectedDate) {
          records.push({ car, record });
        }
      });
    });
    return records;
  }, [cars, selectedDate]);

  const dailyTotal = useMemo(() => {
    return reportData.reduce((sum, item) => sum + item.record.totalCost, 0);
  }, [reportData]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-6xl mx-auto pb-12">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8 no-print">
        <button onClick={onBack} className="flex items-center text-blue-600 font-bold hover:underline">
          <ChevronRight className="w-5 h-5 ml-1" /> العودة للرئيسية
        </button>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="date"
              className="pr-10 pl-4 py-2.5 rounded-xl border border-slate-200 shadow-sm focus:ring-2 focus:ring-blue-500 outline-none font-bold text-slate-700"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 bg-slate-900 text-white px-6 py-2.5 rounded-xl hover:bg-black transition-all shadow-lg font-bold"
          >
            <Printer className="w-5 h-5" /> طباعة التقرير
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden print:shadow-none print:border-0">
        <div className="bg-blue-900 p-10 text-white">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-4xl font-black mb-1">كراج الأخوة</h1>
              <p className="text-blue-300 font-bold">تقرير الصيانة اليومي</p>
            </div>
            <div className="text-left">
              <span className="text-blue-300 text-xs font-black uppercase tracking-widest block mb-1">التاريخ</span>
              <span className="text-2xl font-mono font-bold">{new Date(selectedDate).toLocaleDateString('ar-SA')}</span>
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 flex justify-between items-center border border-white/20">
             <div>
                <span className="text-blue-200 text-xs font-bold block mb-1">عدد العمليات</span>
                <span className="text-3xl font-black">{reportData.length}</span>
             </div>
             <div className="text-left">
                <span className="text-blue-200 text-xs font-bold block mb-1">إجمالي الدخل اليومي</span>
                <span className="text-3xl font-black">{dailyTotal.toLocaleString()} ر.س</span>
             </div>
          </div>
        </div>

        <div className="p-0">
          {reportData.length === 0 ? (
            <div className="py-20 text-center text-slate-400">
              <FileText className="w-16 h-16 mx-auto mb-4 opacity-10" />
              <p className="font-bold">لا توجد عمليات صيانة مسجلة في هذا اليوم</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="p-6 font-black text-slate-600 text-sm">رقم اللوحة</th>
                    <th className="p-6 font-black text-slate-600 text-sm">العميل</th>
                    <th className="p-6 font-black text-slate-600 text-sm">نوع الصيانة</th>
                    <th className="p-6 font-black text-slate-600 text-sm">القطع المستخدمة</th>
                    <th className="p-6 font-black text-slate-600 text-sm">المجموع</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reportData.map((item, idx) => (
                    <tr key={idx} className="hover:bg-blue-50/30 transition-colors">
                      <td className="p-6">
                        <span className="bg-slate-100 px-3 py-1.5 rounded-lg font-mono font-bold text-slate-700 text-xs">{item.car.plateNumber}</span>
                      </td>
                      <td className="p-6">
                        <div className="font-bold text-slate-800">{item.car.ownerName}</div>
                        <div className="text-xs text-slate-400" dir="ltr">{item.car.ownerPhone}</div>
                      </td>
                      <td className="p-6 font-bold text-slate-700">{item.record.maintenanceType}</td>
                      <td className="p-6">
                        <div className="flex flex-wrap gap-1">
                          {item.record.partsReplaced.length > 0 ? (
                            item.record.partsReplaced.map((p, i) => (
                              <span key={i} className="text-[10px] bg-white border border-slate-200 px-2 py-0.5 rounded text-slate-500 font-bold">{p.name}</span>
                            ))
                          ) : (
                            <span className="text-xs text-slate-300">-</span>
                          )}
                        </div>
                      </td>
                      <td className="p-6">
                        <span className="text-lg font-black text-blue-700">{item.record.totalCost.toLocaleString()} ر.س</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DailyReport;
