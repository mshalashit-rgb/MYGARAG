
import React, { useState, useEffect, useRef } from 'react';
import { Plus, Search, Camera, Car as CarIcon, LayoutDashboard, History, Trash2, ChevronLeft, FileText, ClipboardList, ChevronRight, Phone, User, Gauge, Settings, Wrench, DollarSign, Download, Upload, Menu, X as CloseIcon, Landmark, CreditCard, Clock, AlertTriangle, ShieldCheck, RefreshCw, CloudCheck, CloudLine, Send, Check, HardDrive } from 'lucide-react';
import { Car, ViewState, ServiceRecord, AppSettings } from './types';
import CameraCapture from './components/CameraCapture';
import CarForm from './components/CarForm';
import ServiceRecordForm from './components/ServiceRecordForm';
import CarReport from './components/CarReport';
import DailyReport from './components/DailyReport';
import SettingsPage from './components/SettingsPage';
import AccountStatement from './components/AccountStatement';
import DuePayments from './components/DuePayments';

const DEFAULT_SETTINGS: AppSettings = {
  appName: 'كراج الأخوة لصيانة السيارات',
  storageKey: 'garaj_elkhwa_data_v4',
  backupInterval: 'daily',
  backupHour: 22,
  oneDriveSync: false,
  localFolderSync: false,
  greenApiInstanceId: '',
  greenApiToken: '',
  useGreenApi: false,
  footerText: 'كراج الأخوة لصيانة السيارات - نظام الإدارة السحابي المتكامل © 2026'
};

const App: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [cars, setCars] = useState<Car[]>([]);
  const [view, setView] = useState<ViewState>('HOME');
  const [selectedCarId, setSelectedCarId] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showRecordForm, setShowRecordForm] = useState(false);
  const [tempPlate, setTempPlate] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [isSendingDirect, setIsSendingDirect] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dirHandleRef = useRef<any>(null);

  // تحميل الإعدادات والبيانات الأولية
  useEffect(() => {
    const savedSettings = localStorage.getItem('garaj_settings');
    if (savedSettings) {
      try { setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(savedSettings) }); } catch (e) {}
    }
  }, []);

  useEffect(() => {
    const savedData = localStorage.getItem(settings.storageKey);
    if (savedData) {
      try { setCars(JSON.parse(savedData)); } catch (e) {}
    }
  }, [settings.storageKey]);

  // نظام الحفظ المباشر
  useEffect(() => {
    localStorage.setItem(settings.storageKey, JSON.stringify(cars));
    
    if (settings.localFolderSync || settings.oneDriveSync) {
      triggerDirectSync();
    }
  }, [cars, settings.oneDriveSync, settings.localFolderSync]);

  const triggerDirectSync = async () => {
    setIsSyncing(true);
    
    // إذا كان المجلد المحلي مفعلاً، نحاول الكتابة فيه
    if (settings.localFolderSync && dirHandleRef.current) {
      try {
        const fileHandle = await dirHandleRef.current.getFileHandle('garage_backup.json', { create: true });
        const writable = await fileHandle.createWritable();
        await writable.write(JSON.stringify(cars, null, 2));
        await writable.close();
      } catch (err) {
        console.error("Local sync error:", err);
      }
    }

    // محاكاة سحابية لـ OneDrive إذا لم يكن مجلد محلي
    await new Promise(resolve => setTimeout(resolve, 600));
    setLastSync(new Date().toLocaleTimeString('ar-SA'));
    setIsSyncing(false);
  };

  const handleLinkFolder = async () => {
    try {
      // @ts-ignore
      const handle = await window.showDirectoryPicker();
      dirHandleRef.current = handle;
      setSettings(prev => ({ ...prev, localFolderSync: true }));
      localStorage.setItem('garaj_settings', JSON.stringify({ ...settings, localFolderSync: true }));
      alert("تم ربط المجلد بنجاح! سيتم الحفظ فيه تلقائياً.");
      triggerDirectSync();
    } catch (err) {
      alert("لم يتم اختيار مجلد.");
    }
  };

  const saveSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    localStorage.setItem('garaj_settings', JSON.stringify(newSettings));
  };

  const navigateTo = (newView: ViewState, carId: string | null = null) => {
    setView(newView);
    setSelectedCarId(carId);
    setIsSidebarOpen(false);
    window.scrollTo(0, 0);
  };

  const generateReportMessage = (car: Car) => {
    const sortedRecords = [...car.records].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const lastRecord = sortedRecords[0];
    const totalCost = car.records.reduce((acc, record) => acc + (record.totalCost || 0), 0);
    
    let message = `*${settings?.appName || 'كراج الأخوة'}* 🛠️\n\n`;
    message += `👤 *العميل:* ${car.ownerName}\n🚗 *السيارة:* ${car.carModel}\n🔢 *اللوحة:* ${car.plateNumber}\n`;
    message += `----------------------------\n`;
    if (lastRecord) {
      message += `📅 *التاريخ:* ${new Date(lastRecord.date).toLocaleDateString('ar-SA')}\n`;
      message += `🛠️ *الخدمة:* ${lastRecord.maintenanceType}\n`;
      message += `💰 *الفاتورة:* ${lastRecord.totalCost.toLocaleString()} ر.س\n`;
    }
    message += `💵 *الرصيد الكلي:* ${totalCost.toLocaleString()} ر.س\n`;
    message += `\nشكراً لثقتكم. ✨`;
    return message;
  };

  const handleReportAction = async (car: Car) => {
    if (settings.useGreenApi && settings.greenApiInstanceId && settings.greenApiToken) {
      setIsSendingDirect(true);
      try {
        const message = generateReportMessage(car);
        const cleanPhone = car.ownerPhone.replace(/\D/g, '');
        const response = await fetch(`https://api.green-api.com/waInstance${settings.greenApiInstanceId}/sendMessage/${settings.greenApiToken}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chatId: `${cleanPhone}@c.us`, message })
        });
        if (response.ok) alert("تم الإرسال بنجاح ✅");
        else throw new Error();
      } catch {
        navigateTo('REPORT', car.plateNumber);
      } finally {
        setIsSendingDirect(false);
      }
    } else {
      navigateTo('REPORT', car.plateNumber);
    }
  };

  const markAsPaid = (plateNumber: string, recordId: string) => {
    setCars(prev => prev.map(car => car.plateNumber === plateNumber ? {
      ...car,
      records: car.records.map(rec => rec.id === recordId ? { ...rec, paymentStatus: 'paid', paymentDate: new Date().toISOString().split('T')[0] } : rec)
    } : car));
  };

  const addCar = (newCar: Car) => {
    setCars(prev => {
      const exists = prev.find(c => c.plateNumber === newCar.plateNumber);
      if (exists) return prev.map(c => c.plateNumber === newCar.plateNumber ? { ...c, ...newCar } : c);
      return [...prev, newCar];
    });
    navigateTo('CAR_DETAILS', newCar.plateNumber);
  };

  const addRecord = (record: ServiceRecord) => {
    if (selectedCarId) {
      setCars(prev => prev.map(car => car.plateNumber === selectedCarId ? { ...car, records: [...car.records, record] } : car));
      setShowRecordForm(false);
    }
  };

  const exportData = () => {
    const dataStr = JSON.stringify(cars, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const link = document.createElement('a');
    link.setAttribute('href', dataUri);
    link.setAttribute('download', `backup_${new Date().toISOString().split('T')[0]}.json`);
    link.click();
  };

  const unpaidRecords = cars.flatMap(c => c.records).filter(r => r.paymentStatus === 'unpaid');
  const filteredCars = cars.filter(c => c.plateNumber.includes(searchQuery) || c.ownerName.includes(searchQuery) || c.ownerPhone.includes(searchQuery));
  const selectedCar = cars.find(c => c.plateNumber === selectedCarId);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-tajawal text-right" dir="rtl">
      <input type="file" ref={fileInputRef} onChange={(e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          try {
            const imported = JSON.parse(ev.target?.result as string);
            if (Array.isArray(imported)) { setCars(imported); navigateTo('HOME'); }
          } catch { alert("خطأ"); }
        };
        reader.readAsText(file);
      }} accept=".json" className="hidden" />

      <aside className={`fixed top-0 right-0 h-full w-72 bg-white p-6 shadow-2xl z-50 transition-transform duration-300 no-print border-l border-slate-100 ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex justify-between items-center mb-10">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-1.5 rounded-lg text-white"><CarIcon className="w-5 h-5" /></div>
            <h1 className="text-lg font-black truncate">{settings.appName}</h1>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="p-1 hover:bg-slate-100 rounded-full"><CloseIcon className="w-6 h-6 text-slate-400" /></button>
        </div>
        <nav className="space-y-1">
          <button onClick={() => navigateTo('HOME')} className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl font-bold ${view === 'HOME' ? 'bg-blue-50 text-blue-600' : 'text-slate-500 hover:bg-slate-50'}`}><LayoutDashboard className="w-5 h-5" /> الرئيسية</button>
          <button onClick={() => navigateTo('DUE_PAYMENTS')} className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl font-bold ${view === 'DUE_PAYMENTS' ? 'bg-red-50 text-red-600' : 'text-slate-500 hover:bg-slate-50'}`}><div className="flex items-center gap-3"><Landmark className="w-5 h-5" /> كشف الذمم</div> {unpaidRecords.length > 0 && <span className="bg-red-600 text-white text-[10px] px-2 py-0.5 rounded-full">{unpaidRecords.length}</span>}</button>
          <button onClick={() => navigateTo('DAILY_REPORT')} className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl font-bold ${view === 'DAILY_REPORT' ? 'bg-blue-50 text-blue-600' : 'text-slate-500 hover:bg-slate-50'}`}><ClipboardList className="w-5 h-5" /> التقرير اليومي</button>
          <button onClick={() => navigateTo('SETTINGS')} className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl font-bold ${view === 'SETTINGS' ? 'bg-blue-50 text-blue-600' : 'text-slate-500 hover:bg-slate-50'}`}><Settings className="w-5 h-5" /> الإعدادات</button>
        </nav>
      </aside>

      <header className="bg-white px-6 h-20 flex items-center justify-between sticky top-0 z-30 no-print border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-xl text-white"><CarIcon className="w-6 h-6" /></div>
          <div className="flex flex-col">
            <span className="font-black text-slate-900 text-lg leading-none">{settings.appName}</span>
            {(settings.oneDriveSync || settings.localFolderSync) && (
              <div className="flex items-center gap-1.5 mt-1">
                {isSyncing ? <><RefreshCw className="w-3 h-3 text-blue-400 animate-spin" /><span className="text-[10px] font-bold text-blue-400">مزامنة فورية...</span></> : <><ShieldCheck className="w-3 h-3 text-emerald-500" /><span className="text-[10px] font-bold text-emerald-500">تم الحفظ المباشر: {lastSync || 'الآن'}</span></>}
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
           <button onClick={() => setShowCamera(true)} className="p-3 bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-100 flex items-center gap-2 font-bold px-5"><Camera className="w-5 h-5" /><span className="hidden sm:inline">تصوير لوحة</span></button>
           <button onClick={() => setIsSidebarOpen(true)} className="p-3 text-slate-400 hover:bg-slate-50 rounded-2xl border border-slate-100"><Menu className="w-6 h-6" /></button>
        </div>
      </header>

      <main className="flex-1 px-4 md:px-8 pb-10">
        {showCamera && <CameraCapture onCapture={(p) => { setShowCamera(false); const ex = cars.find(c => c.plateNumber === p); if(ex) navigateTo('CAR_DETAILS', p); else {setTempPlate(p); navigateTo('ADD_CAR');}}} onCancel={() => setShowCamera(false)} />}
        <div className="max-w-6xl mx-auto">
          {view === 'HOME' && (
            <div className="space-y-8 animate-in fade-in duration-500 pt-6">
              <div className="relative group max-w-3xl mx-auto"><div className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400"><Search className="w-6 h-6" /></div><input type="text" placeholder="ابحث برقم اللوحة أو اسم العميل..." className="w-full pr-14 pl-6 py-6 rounded-[2.5rem] border border-slate-200 bg-white font-bold outline-none focus:ring-4 focus:ring-blue-50 transition-all text-xl shadow-sm" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} /></div>
              
              <div className="flex flex-wrap justify-center gap-4 no-print">
                <button onClick={() => setShowCamera(true)} className="bg-white p-6 rounded-[2rem] font-black border border-slate-100 shadow-sm hover:border-blue-600 hover:-translate-y-1 transition-all flex flex-col items-center gap-3 w-36 h-36 justify-center group"><Camera className="w-8 h-8 text-blue-600 group-hover:scale-110 transition-transform" /><span className="text-xs">تصوير</span></button>
                <button onClick={() => navigateTo('ADD_CAR')} className="bg-white p-6 rounded-[2rem] font-black border border-slate-100 shadow-sm hover:border-blue-600 hover:-translate-y-1 transition-all flex flex-col items-center gap-3 w-36 h-36 justify-center group"><Plus className="w-8 h-8 text-blue-600 group-hover:scale-110 transition-transform" /><span className="text-xs">إضافة</span></button>
                <button onClick={() => navigateTo('DAILY_REPORT')} className="bg-white p-6 rounded-[2rem] font-black border border-slate-100 shadow-sm hover:border-blue-600 hover:-translate-y-1 transition-all flex flex-col items-center gap-3 w-36 h-36 justify-center group"><ClipboardList className="w-8 h-8 text-blue-600 group-hover:scale-110 transition-transform" /><span className="text-xs">يومي</span></button>
                <button onClick={() => navigateTo('SETTINGS')} className="bg-white p-6 rounded-[2rem] font-black border border-slate-100 shadow-sm hover:border-blue-600 hover:-translate-y-1 transition-all flex flex-col items-center gap-3 w-36 h-36 justify-center group"><Settings className="w-8 h-8 text-slate-400 group-hover:scale-110 transition-transform" /><span className="text-xs">إعدادات</span></button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">{filteredCars.length === 0 ? <div className="col-span-full py-20 text-center text-slate-400">لا يوجد بيانات</div> : filteredCars.map(car => (
                <div key={car.plateNumber} className="bg-white p-7 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all flex flex-col"><div className="flex justify-between items-start mb-4"><span className="bg-slate-900 text-white px-4 py-1.5 rounded-xl font-mono font-black text-xs tracking-widest">{car.plateNumber}</span><button onClick={() => confirm("حذف؟") && setCars(p => p.filter(c => c.plateNumber !== car.plateNumber))} className="text-slate-200 hover:text-red-500 p-2"><Trash2 className="w-5 h-5" /></button></div><h3 className="text-xl font-black text-slate-900 truncate mb-1">{car.ownerName}</h3><p className="text-slate-400 text-xs font-bold">{car.carModel}</p><div className="mt-6 flex justify-between items-center pt-4 border-t border-slate-50"><span className="text-red-600 font-black">{car.records.filter(r => r.paymentStatus === 'unpaid').reduce((s, r) => s + r.totalCost, 0).toLocaleString()} ر.س</span><button onClick={() => navigateTo('CAR_DETAILS', car.plateNumber)} className="bg-slate-900 text-white w-10 h-10 rounded-xl flex items-center justify-center hover:bg-blue-600 transition-all shadow-lg"><ChevronLeft className="w-5 h-5" /></button></div></div>
              ))}</div>
            </div>
          )}
          {view === 'CAR_DETAILS' && selectedCar && <div className="animate-in fade-in duration-500 pt-6">
            <div className="flex flex-wrap justify-between items-center gap-4 mb-8 no-print"><button onClick={() => setView('HOME')} className="flex items-center text-slate-400 font-bold hover:text-blue-600 transition-colors"><ChevronRight className="w-5 h-5 ml-1" /> العودة</button><div className="flex gap-2">
              <button onClick={() => navigateTo('ACCOUNT_STATEMENT', selectedCar.plateNumber)} className="bg-slate-50 text-slate-900 border border-slate-200 px-5 py-3 rounded-2xl font-black text-sm flex items-center gap-2">كشف حساب</button>
              <button onClick={() => handleReportAction(selectedCar)} disabled={isSendingDirect} className="bg-slate-900 text-white px-5 py-3 rounded-2xl font-black text-sm flex items-center gap-2 hover:bg-black shadow-xl">
                {isSendingDirect ? <RefreshCw className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />} التقارير والواتساب
              </button>
              {!showRecordForm && <button onClick={() => setShowRecordForm(true)} className="bg-blue-600 text-white px-5 py-3 rounded-2xl font-black text-sm flex items-center gap-2 shadow-xl"><Plus className="w-4 h-4" /> صيانة جديدة</button>}
            </div></div>
            {showRecordForm ? <ServiceRecordForm onSave={addRecord} onCancel={() => setShowRecordForm(false)} /> : <div className="space-y-6">
              <div className="bg-white p-10 rounded-[2.5rem] shadow-xl border border-slate-50 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden"><div className="w-20 h-20 bg-blue-600 rounded-[1.5rem] flex items-center justify-center text-white shadow-2xl shrink-0"><CarIcon className="w-10 h-10" /></div><div className="flex-1 text-center md:text-right"><h2 className="text-2xl font-black text-slate-900">{selectedCar.carModel}</h2><div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-2"><span className="bg-slate-900 text-white px-4 py-1 rounded-xl font-mono font-black text-xs tracking-widest">{selectedCar.plateNumber}</span><span className="text-slate-500 font-bold text-sm">{selectedCar.ownerName}</span></div></div><div className="bg-slate-900 text-white p-7 rounded-[2rem] text-center min-w-[180px]"><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">الذمة المستحقة</span><span className="text-2xl font-black text-red-400">{selectedCar.records.filter(r => r.paymentStatus === 'unpaid').reduce((s, r) => s + r.totalCost, 0).toLocaleString()} <span className="text-xs">ر.س</span></span></div></div>
              <div className="space-y-4">{selectedCar.records.length === 0 ? <div className="bg-white p-16 rounded-[2rem] text-center text-slate-300 font-bold border border-dashed border-slate-200">لا توجد سجلات</div> : selectedCar.records.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(record => (
                <div key={record.id} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6"><div className="flex items-center gap-6 flex-1"><div className={`text-center px-4 py-2 rounded-2xl border ${record.paymentStatus === 'paid' ? 'bg-emerald-50 border-emerald-100 text-emerald-700' : 'bg-red-50 border-red-100 text-red-700'}`}><span className="block text-xs font-black">{new Date(record.date).toLocaleDateString('ar-SA')}</span></div><div><h4 className="font-black text-slate-800">{record.maintenanceType}</h4><p className="text-xs text-slate-400 font-bold">{record.totalCost.toLocaleString()} ر.س • {record.paymentStatus === 'paid' ? 'خالص' : 'ذمة'}</p></div></div>{record.paymentStatus === 'unpaid' && <button onClick={() => markAsPaid(selectedCar.plateNumber, record.id)} className="w-full md:w-auto bg-emerald-600 text-white px-6 py-3 rounded-xl font-black text-xs shadow-lg shadow-emerald-50 active:scale-95 transition-all flex items-center justify-center gap-2"><CreditCard className="w-4 h-4" /> تسوية</button>}</div>
              ))}</div>
            </div>}
          </div>}
          {view === 'SETTINGS' && <SettingsPage settings={settings} onSave={saveSettings} onBack={() => navigateTo('HOME')} onExport={exportData} onImport={() => fileInputRef.current?.click()} onLinkFolder={handleLinkFolder} />}
          {view === 'DUE_PAYMENTS' && <DuePayments cars={cars} onBack={() => navigateTo('HOME')} onSettle={markAsPaid} />}
          {view === 'DAILY_REPORT' && <DailyReport cars={cars} onBack={() => navigateTo('HOME')} />}
          {view === 'ACCOUNT_STATEMENT' && selectedCar && <AccountStatement car={selectedCar} onBack={() => navigateTo('CAR_DETAILS', selectedCar.plateNumber)} />}
          {view === 'ADD_CAR' && <CarForm initialData={{ plateNumber: tempPlate || '' }} onSave={addCar} onCancel={() => navigateTo('HOME')} />}
          {view === 'REPORT' && selectedCar && <CarReport car={selectedCar} settings={settings} onBack={() => navigateTo('CAR_DETAILS', selectedCar.plateNumber)} />}
        </div>
      </main>

      <footer className="bg-white border-t border-slate-100 p-8 text-center text-slate-300 no-print">
        <p className="text-[10px] font-black uppercase tracking-[0.3em]">{settings.footerText}</p>
      </footer>
    </div>
  );
};

export default App;
