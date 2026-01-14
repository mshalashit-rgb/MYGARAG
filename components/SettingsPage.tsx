
import React, { useState } from 'react';
import { AppSettings } from '../types';
import { Save, ChevronRight, Globe, Database, Cloud, MessageSquare, ShieldCheck, Info, Download, RefreshCw, Clock, MessageCircle, Key, Hash, Layout, HardDrive, FolderOpen } from 'lucide-react';

interface SettingsPageProps {
  settings: AppSettings;
  onSave: (settings: AppSettings) => void;
  onBack: () => void;
  onExport: () => void;
  onImport: () => void;
  onLinkFolder: () => void;
}

const SettingsPage: React.FC<SettingsPageProps> = ({ settings, onSave, onBack, onExport, onImport, onLinkFolder }) => {
  const [formData, setFormData] = useState<AppSettings>(settings);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    alert("تم حفظ الإعدادات بنجاح");
  };

  const inputClasses = "w-full px-5 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-blue-50 outline-none transition-all font-bold text-slate-700 bg-slate-50/30 group-focus-within:border-blue-400";
  const sectionClasses = "bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6 mb-8";
  const labelClasses = "block text-xs font-black text-slate-400 mb-2 uppercase tracking-widest mr-1";
  const iconClasses = "absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-500 transition-colors";

  return (
    <div className="max-w-3xl mx-auto pb-20 pt-6">
      <div className="flex items-center justify-between mb-8">
        <button onClick={onBack} className="flex items-center text-slate-500 font-bold hover:text-blue-600 transition-colors">
          <ChevronRight className="w-5 h-5 ml-1" /> العودة
        </button>
        <h2 className="text-2xl font-black text-slate-900">إعدادات النظام</h2>
      </div>

      <form onSubmit={handleSubmit}>
        {/* المزامنة المباشرة مع OneDrive */}
        <div className={sectionClasses}>
          <div className="flex items-center gap-3 text-sky-500 mb-2">
            <div className="p-2 bg-sky-50 rounded-xl"><HardDrive className="w-5 h-5" /></div>
            <h3 className="font-black text-lg">نظام الحفظ المباشر (Direct Sync)</h3>
          </div>
          
          <div className="p-6 bg-slate-900 text-white rounded-[2rem] shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-24 h-24 bg-blue-600/20 rounded-full -ml-12 -mt-12 group-hover:scale-150 transition-transform duration-700"></div>
            <div className="relative z-10">
              <p className="font-bold text-sm mb-4 opacity-80 leading-relaxed">لتحقيق "الحفظ المباشر" في OneDrive، اختر مجلد OneDrive المحلي على جهازك وسيقوم التطبيق بالكتابة فيه فوراً.</p>
              <button 
                type="button" 
                onClick={onLinkFolder}
                className={`w-full py-4 rounded-xl font-black flex items-center justify-center gap-3 transition-all ${formData.localFolderSync ? 'bg-emerald-600' : 'bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-900/40'}`}
              >
                {formData.localFolderSync ? <ShieldCheck className="w-5 h-5" /> : <FolderOpen className="w-5 h-5" />}
                {formData.localFolderSync ? 'المجلد مرتبط حالياً (اضغط لتغييره)' : 'ربط مجلد OneDrive المحلي'}
              </button>
            </div>
          </div>
          
          <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-2xl border border-blue-100">
             <Info className="w-5 h-5 text-blue-500 shrink-0" />
             <p className="text-[10px] text-blue-800 font-bold">هذه الطريقة تضمن أن بياناتك موجودة على جهازك وفي سحابة OneDrive فور ضغطك على زر حفظ، دون أي انتظار للمزامنة اليدوية.</p>
          </div>
        </div>

        {/* هوية الكراج */}
        <div className={sectionClasses}>
          <div className="flex items-center gap-3 text-blue-600 mb-2">
            <div className="p-2 bg-blue-50 rounded-xl"><Globe className="w-5 h-5" /></div>
            <h3 className="font-black text-lg">هوية الكراج وتصميم الواجهة</h3>
          </div>
          <div className="space-y-6">
            <div>
              <label className={labelClasses}>اسم التطبيق / الكراج المعتمد</label>
              <input type="text" className={inputClasses} value={formData.appName} onChange={(e) => setFormData({ ...formData, appName: e.target.value })} />
            </div>
            <div>
              <label className={labelClasses}>نص التذييل (Footer Text)</label>
              <div className="relative group">
                <Layout className={iconClasses} />
                <input type="text" className={`${inputClasses} pr-12`} value={formData.footerText} onChange={(e) => setFormData({ ...formData, footerText: e.target.value })} />
              </div>
            </div>
          </div>
        </div>

        {/* إعدادات الواتساب Green API */}
        <div className={sectionClasses}>
          <div className="flex items-center gap-3 text-emerald-600 mb-2">
            <div className="p-2 bg-emerald-50 rounded-xl"><MessageCircle className="w-5 h-5" /></div>
            <h3 className="font-black text-lg">إعدادات الواتساب (Green API)</h3>
          </div>
          <div className={`p-6 rounded-3xl border-2 transition-all ${formData.useGreenApi ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-slate-50 border-slate-100'}`}>
            <div className="flex items-center justify-between">
              <p className="font-black text-lg">تفعيل الإرسال التلقائي</p>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" checked={formData.useGreenApi} onChange={(e) => setFormData({ ...formData, useGreenApi: e.target.checked })} />
                <div className="w-14 h-7 bg-slate-200 rounded-full peer peer-checked:bg-white/20 after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:rounded-full after:h-5 after:w-6 after:transition-all peer-checked:after:translate-x-full"></div>
              </label>
            </div>
          </div>
          {formData.useGreenApi && (
            <div className="space-y-6 pt-2 animate-in slide-in-from-top-4 duration-300">
              <div className="group"><label className={labelClasses}>Instance ID</label><div className="relative"><Hash className={iconClasses} /><input type="text" className={`${inputClasses} pr-12`} value={formData.greenApiInstanceId} onChange={(e) => setFormData({ ...formData, greenApiInstanceId: e.target.value })} /></div></div>
              <div className="group"><label className={labelClasses}>API Token</label><div className="relative"><Key className={iconClasses} /><input type="password" className={`${inputClasses} pr-12`} value={formData.greenApiToken} onChange={(e) => setFormData({ ...formData, greenApiToken: e.target.value })} /></div></div>
            </div>
          )}
        </div>

        <div className={sectionClasses}>
          <div className="flex items-center gap-3 text-slate-600 mb-2"><div className="p-2 bg-slate-100 rounded-xl"><Database className="w-5 h-5" /></div><h3 className="font-black text-lg">النسخ الاحتياطي اليدوي</h3></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button type="button" onClick={onExport} className="flex items-center justify-center gap-3 p-5 rounded-2xl bg-slate-900 text-white font-black hover:bg-black transition-all shadow-xl active:scale-95"><Download className="w-5 h-5 text-blue-400" /> تصدير ملف</button>
            <button type="button" onClick={onImport} className="flex items-center justify-center gap-3 p-5 rounded-2xl border-2 border-slate-100 bg-white text-slate-700 font-black hover:bg-slate-50 transition-all active:scale-95"><RefreshCw className="w-5 h-5 text-emerald-500" /> استعادة من ملف</button>
          </div>
        </div>

        <button type="submit" className="w-full bg-blue-600 text-white py-6 rounded-[2rem] font-black text-xl hover:bg-blue-700 transition-all shadow-2xl shadow-blue-100 flex items-center justify-center gap-4 active:scale-95 mb-10"><Save className="w-7 h-7" /> حفظ كافة الإعدادات</button>
      </form>
    </div>
  );
};

export default SettingsPage;
