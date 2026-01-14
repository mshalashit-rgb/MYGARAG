
import React, { useState } from 'react';
import { Car, AppSettings } from '../types';
import { Printer, Calendar, Gauge, User, Phone, Hash, ChevronRight, MessageCircle, DollarSign, Settings, FileText, Wrench, Send, Loader2, Check } from 'lucide-react';

interface CarReportProps {
  car: Car;
  onBack: () => void;
  settings?: AppSettings;
}

const CarReport: React.FC<CarReportProps> = ({ car, onBack, settings }) => {
  const [isSending, setIsSending] = useState(false);
  const [sendSuccess, setSendSuccess] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const totalCost = car.records.reduce((acc, record) => acc + (record.totalCost || 0), 0);

  const generateMessage = () => {
    const sortedRecords = [...car.records].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const lastRecord = sortedRecords[0];
    
    let message = `*${settings?.appName || 'كراج الأخوة'}* 🛠️\n\n`;
    message += `*تقرير صيانة المركبة*\n`;
    message += `👤 *العميل:* ${car.ownerName}\n`;
    message += `🚗 *السيارة:* ${car.carModel}\n`;
    message += `🔢 *اللوحة:* ${car.plateNumber}\n`;
    message += `----------------------------\n`;
    
    if (lastRecord) {
      message += `📅 *التاريخ:* ${new Date(lastRecord.date).toLocaleDateString('ar-SA')}\n`;
      message += `🛠️ *نوع الخدمة:* ${lastRecord.maintenanceType}\n`;
      message += `📏 *قراءة العداد:* ${lastRecord.odometer.toLocaleString()} كم\n`;
      
      if (lastRecord.partsReplaced.length > 0) {
        message += `\n*⚙️ قطع الغيار المركبة:*\n`;
        lastRecord.partsReplaced.forEach(p => {
          message += ` - ${p.name}: ${p.price} ر.س\n`;
        });
      }
      
      message += `\n🔧 *أجور اليد:* ${lastRecord.laborCost} ر.س\n`;
      message += `💰 *إجمالي الفاتورة:* ${lastRecord.totalCost.toLocaleString()} ر.س\n`;
      
      if (lastRecord.nextServiceDate || lastRecord.nextServiceOdometer) {
        message += `----------------------------\n`;
        message += `⚠️ *توصية الصيانة القادمة:*\n`;
        if (lastRecord.nextServiceDate) message += `🗓️ الموعد: ${new Date(lastRecord.nextServiceDate).toLocaleDateString('ar-SA')}\n`;
        if (lastRecord.nextServiceOdometer) message += `🛣️ عند العداد: ${lastRecord.nextServiceOdometer.toLocaleString()} كم\n`;
      }
    }
    
    message += `\n💵 *إجمالي المسحوبات السابقة:* ${totalCost.toLocaleString()} ر.س\n`;
    message += `\nشكراً لثقتكم بنا. ✨`;
    return message;
  };

  const handleSendWhatsApp = async () => {
    const message = generateMessage();

    // الطريق البرمجي الأول: استخدام Green API إذا كان مفعلاً
    if (settings?.useGreenApi && settings.greenApiInstanceId && settings.greenApiToken) {
      setIsSending(true);
      try {
        const cleanPhone = car.ownerPhone.replace(/\D/g, '');
        const chatId = `${cleanPhone}@c.us`;
        
        const response = await fetch(`https://api.green-api.com/waInstance${settings.greenApiInstanceId}/sendMessage/${settings.greenApiToken}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chatId, message })
        });

        if (response.ok) {
          setSendSuccess(true);
          setTimeout(() => setSendSuccess(false), 3000);
          alert("تم الإرسال بنجاح عبر Green API ✅");
        } else {
          throw new Error("فشل الإرسال عبر API");
        }
      } catch (error) {
        console.error("Green API Error:", error);
        alert("فشل الإرسال المباشر. جاري فتح الواتساب يدوياً...");
        openWhatsAppManual(message);
      } finally {
        setIsSending(false);
      }
    } else {
      // الطريق البرمجي الثاني: الطريقة التقليدية (فتح التطبيق)
      openWhatsAppManual(message);
    }
  };

  const openWhatsAppManual = (message: string) => {
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${car.ownerPhone.replace(/\D/g, '')}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6 no-print">
        <button onClick={onBack} className="flex items-center text-blue-600 font-bold hover:underline">
          <ChevronRight className="w-5 h-5 ml-1" /> العودة للتفاصيل
        </button>
        <div className="flex gap-2">
          <button
            onClick={handleSendWhatsApp}
            disabled={isSending}
            className={`flex items-center gap-2 text-white px-6 py-3 rounded-2xl shadow-xl font-black transition-all active:scale-95 ${isSending ? 'bg-slate-400' : (sendSuccess ? 'bg-emerald-600' : 'bg-green-600 hover:bg-green-700')}`}
          >
            {isSending ? <Loader2 className="w-5 h-5 animate-spin" /> : (sendSuccess ? <Check className="w-5 h-5" /> : (settings?.useGreenApi ? <Send className="w-5 h-5" /> : <MessageCircle className="w-5 h-5" />))}
            {sendSuccess ? 'تم الإرسال' : (settings?.useGreenApi ? 'إرسال مباشر (API)' : 'إرسال واتساب')}
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 bg-slate-800 text-white px-6 py-3 rounded-2xl hover:bg-slate-900 shadow-xl font-black transition-all active:scale-95"
          >
            <Printer className="w-5 h-5" /> طباعة
          </button>
        </div>
      </div>

      <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden print:shadow-none print:border-0 border border-slate-50">
        <div className="bg-slate-900 p-10 text-white">
          <div className="flex justify-between items-start mb-12">
            <div>
              <h1 className="text-4xl font-black mb-1 tracking-tight">{settings?.appName || 'كراج الأخوة'}</h1>
              <p className="text-blue-400 font-black text-sm uppercase tracking-widest">تقرير الصيانة والحساب</p>
            </div>
            <div className="bg-white/5 px-6 py-3 rounded-2xl border border-white/5 text-center">
              <span className="text-[10px] font-black uppercase tracking-widest block opacity-40">التاريخ</span>
              <span className="font-mono text-lg font-black">{new Date().toLocaleDateString('ar-SA')}</span>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 bg-white/5 p-8 rounded-[2rem] border border-white/5">
            <div><span className="text-slate-500 text-[10px] font-black uppercase tracking-widest block mb-2">العميل</span><span className="font-black text-lg">{car.ownerName}</span></div>
            <div><span className="text-slate-500 text-[10px] font-black uppercase tracking-widest block mb-2">رقم اللوحة</span><span className="font-black text-lg font-mono tracking-widest">{car.plateNumber}</span></div>
            <div><span className="text-slate-500 text-[10px] font-black uppercase tracking-widest block mb-2">المركبة</span><span className="font-black text-lg">{car.carModel}</span></div>
            <div><span className="text-slate-500 text-[10px] font-black uppercase tracking-widest block mb-2">الجوال</span><span dir="ltr" className="font-black text-lg">{car.ownerPhone}</span></div>
          </div>
        </div>

        <div className="p-12">
          <div className="flex justify-between items-center mb-12 border-b pb-8 border-slate-100">
            <h2 className="text-3xl font-black text-slate-900 flex items-center gap-4"><Calendar className="w-8 h-8 text-blue-600" /> سجل العمليات المالية</h2>
            <div className="text-left bg-blue-50 px-8 py-4 rounded-3xl border border-blue-100">
              <span className="text-blue-400 text-[10px] font-black uppercase tracking-widest block mb-1">إجمالي التكاليف</span>
              <span className="text-3xl font-black text-blue-700">{totalCost.toLocaleString()} <span className="text-sm font-bold opacity-60">ر.س</span></span>
            </div>
          </div>

          <div className="space-y-12">
            {car.records.length === 0 ? (
              <div className="text-center py-24 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
                <p className="text-slate-400 font-black text-xl">لا توجد سجلات حالية</p>
              </div>
            ) : (
              car.records.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(record => (
                <div key={record.id} className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-sm hover:shadow-2xl transition-all duration-500 group">
                  <div className="flex flex-wrap justify-between items-start gap-8 mb-8 border-b border-slate-50 pb-8">
                    <div>
                      <span className="text-xs font-black text-blue-600 mb-2 block uppercase tracking-widest">{new Date(record.date).toLocaleDateString('ar-SA')}</span>
                      <h3 className="text-3xl font-black text-slate-900 group-hover:text-blue-600 transition-colors">{record.maintenanceType}</h3>
                    </div>
                    <div className="text-left bg-slate-900 text-white px-8 py-4 rounded-2xl shadow-xl">
                       <span className="text-[10px] font-black opacity-40 uppercase block mb-1">صافي الفاتورة</span>
                       <div className="text-3xl font-black">{record.totalCost.toLocaleString()} ر.س</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    {record.partsReplaced.length > 0 && (
                      <div className="bg-slate-50/50 p-6 rounded-[2rem] border border-slate-100">
                        <p className="text-xs font-black text-slate-400 mb-4 border-b border-slate-100 pb-3 flex items-center gap-2 uppercase tracking-widest">
                          <Settings className="w-4 h-4 text-blue-500" /> تفاصيل قطع الغيار
                        </p>
                        <div className="space-y-3">
                          {record.partsReplaced.map((part, i) => (
                            <div key={i} className="flex justify-between items-center">
                              <span className="text-slate-700 font-black">{part.name}</span>
                              <span className="font-mono font-black text-slate-900 bg-white px-3 py-1 rounded-lg border border-slate-200 shadow-sm">{part.price.toLocaleString()} ر.س</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="bg-slate-50/50 p-6 rounded-[2rem] border border-slate-100">
                      <p className="text-xs font-black text-slate-400 mb-4 border-b border-slate-100 pb-3 flex items-center gap-2 uppercase tracking-widest">
                        <Wrench className="w-4 h-4 text-blue-500" /> أجور العمل والبيانات
                      </p>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-700 font-black">أجور اليد</span>
                          <span className="font-mono font-black text-slate-900 bg-white px-3 py-1 rounded-lg border border-slate-200 shadow-sm">{record.laborCost.toLocaleString()} ر.س</span>
                        </div>
                        <div className="flex justify-between items-center pt-3 border-t border-slate-100">
                          <span className="text-slate-700 font-black">قراءة العداد</span>
                          <span className="font-black text-blue-600 flex items-center gap-2 bg-white px-3 py-1 rounded-lg border border-slate-200 shadow-sm"><Gauge className="w-4 h-4" /> {record.odometer.toLocaleString()} كم</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-slate-50 p-12 text-center border-t border-slate-100">
           <p className="text-slate-900 font-black mb-2 text-xl tracking-tight">نتمنى لكم قيادة آمنة وسلامة دائمة</p>
           <p className="text-slate-400 text-xs font-black uppercase tracking-widest">{settings?.footerText}</p>
        </div>
      </div>
    </div>
  );
};

export default CarReport;
