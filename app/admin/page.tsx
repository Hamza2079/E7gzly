// @ts-nocheck
import { createServer } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { approveProvider, rejectProvider } from "./actions"
import { Clock, Users, List, Activity, ArrowRight, ArrowLeft } from "lucide-react"
import { getTranslations } from "@/lib/i18n/server"

export async function generateMetadata() {
  const { dict } = await getTranslations()
  return { title: `${dict.admin.dashboard} | ${dict.common.appName}` }
}

export default async function AdminPage() {
  const [supabase, { dict, locale, dir }] = await Promise.all([
    createServer(),
    getTranslations(),
  ])
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const isAr = locale === "ar"

  const { data: profile } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single()

  if (profile?.role !== "admin") redirect("/dashboard")

  const { data: pendingDoctors } = await supabase
    .from("providers")
    .select("*, users(full_name, email), specialties(name, name_ar)")
    .eq("verification_status", "pending")
    .order("created_at", { ascending: false })

  const today = new Date().toISOString().split("T")[0]
  const { data: activeQueues } = await supabase
    .from("queues")
    .select("*, providers(*, users(full_name), specialties(name, name_ar))")
    .eq("date", today)
    .in("status", ["open", "paused", "closed"])

  const totalQueues = activeQueues?.length || 0
  const totalServedMock = 1208

  return (
    <div className="space-y-8" dir={dir}>
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
            {isAr ? "نظرة عامة والتحليلات" : "Overview Analytics"}
          </h1>
          <p className="text-sm font-medium text-gray-500 mt-1">
            {isAr ? "متابعة أداء العيادات وإدارة الطوابير في الوقت الحقيقي." : "Real-time clinical throughput and queue orchestration."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-[10px] font-bold tracking-widest text-gray-900 uppercase">
            {isAr ? "تحديث مباشر" : "Live Update"}
          </span>
        </div>
      </div>

      {/* Top 3 KPI Cards */}
      <div className="grid gap-6 sm:grid-cols-3">
        <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100 relative">
          <div className="flex justify-between items-start mb-6">
            <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <List className="h-5 w-5" />
            </div>
            <span className="text-[10px] font-bold text-green-600 bg-green-50 px-2 py-1 rounded-md">
              {isAr ? "+12% عن الساعة الماضية" : "+12% vs last hour"}
            </span>
          </div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">
            {isAr ? "الطوابير النشطة" : "Active Queues"}
          </p>
          <h2 className="text-4xl font-black text-gray-900">{totalQueues}</h2>
          <div className="mt-4 h-1 w-20 bg-blue-600 rounded-full" />
        </div>

        <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100 relative">
          <div className="flex justify-between items-start mb-6">
            <div className="h-10 w-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center shrink-0">
              <Users className="h-5 w-5" />
            </div>
            <span className="text-[10px] font-bold text-green-600 bg-green-50 px-2 py-1 rounded-md">
              {isAr ? "+94 اليوم" : "+94 today"}
            </span>
          </div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">
            {isAr ? "المرضى المخدومون" : "Patients Served"}
          </p>
          <h2 className="text-4xl font-black text-gray-900">{totalServedMock.toLocaleString(isAr ? "ar-EG" : "en-US")}</h2>
          <div className="mt-4 flex -space-x-2 rtl:space-x-reverse">
            <img src="https://i.pravatar.cc/150?img=11" className="h-6 w-6 rounded-full border-2 border-white" alt="Avatar" />
            <img src="https://i.pravatar.cc/150?img=12" className="h-6 w-6 rounded-full border-2 border-white" alt="Avatar" />
            <img src="https://i.pravatar.cc/150?img=13" className="h-6 w-6 rounded-full border-2 border-white" alt="Avatar" />
            <span className="text-[10px] font-bold text-gray-400 ms-3 self-center ps-2">
              {isAr ? "+1.1 ألف آخرين" : "+1.1k others"}
            </span>
          </div>
        </div>

        <div className="bg-blue-600 rounded-[2rem] p-8 shadow-xl shadow-blue-600/30 text-white relative overflow-hidden">
          <div className="absolute end-[-40px] bottom-[-40px] opacity-10">
            <Clock className="h-48 w-48" />
          </div>
          <div className="flex justify-between items-start mb-6 relative z-10">
            <div className="h-10 w-10 rounded-xl bg-white/20 backdrop-blur-md text-white flex items-center justify-center shrink-0">
              <Activity className="h-5 w-5" />
            </div>
            <span className="text-[10px] font-bold text-white bg-white/20 backdrop-blur-md px-2 py-1 rounded-md">
              {isAr ? "مستقر" : "STABLE"}
            </span>
          </div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-blue-200 mb-1 relative z-10">
            {isAr ? "متوسط وقت الانتظار" : "Avg Wait Time"}
          </p>
          <h2 className="text-5xl font-black relative z-10">
            18 <span className="text-2xl font-semibold opacity-80">{dict.common.minuteShort}</span>
          </h2>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {isAr ? "مراقبة حالة العيادات والأطباء" : "Clinic & Doctor Status Monitor"}
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              {isAr ? "مراقبة حية لجميع نقاط العيادات النشطة." : "Live monitoring of all active clinical endpoints."}
            </p>
          </div>
          <div className="flex gap-2">
            <button className="text-xs font-bold text-gray-600 bg-gray-50 px-4 py-2 rounded-lg hover:bg-gray-100">
              {isAr ? "تصفية حسب العيادة" : "Filter by Clinic"}
            </button>
            <button className="text-xs font-bold text-gray-600 bg-gray-50 px-4 py-2 rounded-lg hover:bg-gray-100">
              {isAr ? "تصدير التقرير" : "Export Report"}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start">
            <thead className="bg-white text-[10px] font-bold tracking-widest uppercase text-gray-400 border-b border-gray-100">
              <tr>
                <th className="pb-4">{isAr ? "اسم العيادة" : "Clinic Name"}</th>
                <th className="pb-4">{isAr ? "الطبيب" : "Practitioner"}</th>
                <th className="pb-4">{isAr ? "الطابور الحالي" : "Current Queue"}</th>
                <th className="pb-4">{dict.common.status}</th>
                <th className="pb-4 text-end">{dict.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 text-sm">
              {(!activeQueues || activeQueues.length === 0) ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-gray-400 font-medium">
                    {isAr ? "لا توجد طوابير نشطة اليوم." : "No active queues today."}
                  </td>
                </tr>
              ) : (
                activeQueues.map(queue => {
                  const doc = queue.providers
                  const spec = (isAr ? doc?.specialties?.name_ar : doc?.specialties?.name) || doc?.specialties?.name || (isAr ? "عام" : "General")
                  const isOverloaded = queue.current_serving && queue.current_serving > 20

                  return (
                    <tr key={queue.id} className="hover:bg-gray-50/50 transition">
                      <td className="py-5">
                        <p className="font-bold text-gray-900">{doc?.clinic_name || (isAr ? "عيادة خاصة" : "Private Clinic")}</p>
                        <p className="text-xs text-blue-400 mt-0.5">{doc?.city || (isAr ? "فرع محلي" : "Local Branch")}</p>
                      </td>
                      <td className="py-5">
                        <div className="flex items-center gap-3">
                          <img src={`https://i.pravatar.cc/150?u=${doc.id}`} className="h-8 w-8 rounded-lg object-cover bg-gray-200" alt="Doctor" />
                          <div>
                            <p className="font-bold text-gray-900">{dict.patient.drPrefix} {doc?.users?.full_name}</p>
                            <p className="text-[10px] text-gray-500">{spec}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-5">
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-bold text-gray-900">{queue.current_number || 0}</span>
                          <span className={`text-xs ${isOverloaded ? "text-red-500 font-medium" : "text-gray-400"}`}>
                            {isOverloaded ? (isAr ? "ضغط مرتفع" : "high volume") : (isAr ? "في الانتظار" : "waiting")}
                          </span>
                        </div>
                      </td>
                      <td className="py-5">
                        {queue.status === "open" ? (
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest ${isOverloaded ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${isOverloaded ? 'bg-red-500' : 'bg-green-500'}`} />{" "}
                            {isOverloaded ? (isAr ? "مزدحم" : "Overloaded") : (isAr ? "يعمل" : "Operational")}
                          </span>
                        ) : queue.status === "paused" ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest bg-yellow-50 text-yellow-600">
                            <span className="h-1.5 w-1.5 rounded-full bg-yellow-500" /> {isAr ? "متوقف مؤقتاً" : "Paused"}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest bg-gray-50 text-gray-500">
                            <span className="h-1.5 w-1.5 rounded-full bg-gray-400" /> {isAr ? "مغلق" : "Idle"}
                          </span>
                        )}
                      </td>
                      <td className="py-5 text-end">
                        <button className="text-xs font-bold text-red-500 hover:text-red-700 transition">
                          {isAr ? "إغلاق إجباري" : "Force Close Queue"}
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex items-center justify-between text-xs text-gray-400 font-medium pt-4 border-t border-gray-50">
          <p>{isAr ? `عرض ${activeQueues?.length || 0} عيادة نشطة.` : `Showing ${activeQueues?.length || 0} active clinical endpoints.`}</p>
          <div className="flex gap-4 items-center">
            <span>{'<'}</span>
            <span className="text-gray-900 font-bold">1</span>
            <span>2</span>
            <span>3</span>
            <span>{'>'}</span>
          </div>
        </div>
      </div>

      {/* Footer Grids */}
      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 bg-gradient-to-br from-indigo-50/50 to-blue-50/50 rounded-[2rem] p-8 border border-white flex justify-between shadow-[0_4px_24px_0_rgba(224,231,255,0.5)]">
          <div className="pe-12">
            <h3 className="font-bold text-gray-900 mb-2">
              {isAr ? "توزيع الموارد التنبؤي" : "Predictive Resource Allocation"}
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed max-w-sm mb-6">
              {isAr
                ? "بناءً على تدفق المرضى الحالي، نوصي بإعادة توزيع الموارد بين العيادات لتقليل أوقات الانتظار."
                : "Based on current patient flow, we recommend re-allocating resources between clinics to normalize wait times."}
            </p>
            <button className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-sm hover:bg-blue-700 transition">
              {isAr ? "تطبيق التوصية" : "Apply Recommendation"}
            </button>
          </div>
          <div className="hidden sm:flex flex-col justify-end bg-white/40 p-4 rounded-xl border border-white">
            <p className="text-[8px] font-bold uppercase tracking-widest text-blue-800 text-center mb-2">
              {isAr ? "مؤشر النمو" : "Growth Trend"}
            </p>
            <div className="flex items-end gap-2 h-20">
              <div className="w-6 bg-blue-200 rounded-t-sm h-1/3" />
              <div className="w-6 bg-blue-400 rounded-t-sm h-2/3 shadow-sm" />
              <div className="w-6 bg-blue-600 rounded-t-sm h-full shadow-md" />
              <div className="w-6 bg-blue-300 rounded-t-sm h-1/2" />
            </div>
          </div>
        </div>

        <div className="bg-[#EEF2FF] rounded-[2rem] p-8 border border-white shadow-sm flex flex-col justify-center">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-blue-800 mb-4 text-center">
            {isAr ? "إجراءات سريعة" : "Quick Action Hub"}
          </h3>
          <div className="space-y-3">
            <button className="w-full bg-white text-gray-900 text-sm font-bold p-4 flex items-center justify-between rounded-xl shadow-sm hover:shadow transition">
              {isAr ? "إعادة ضبط الطوابير" : "Bulk Queue Reset"}{" "}
              {isAr ? <ArrowLeft className="h-4 w-4 text-gray-400" /> : <ArrowRight className="h-4 w-4 text-gray-400" />}
            </button>
            <button className="w-full bg-white text-gray-900 text-sm font-bold p-4 flex items-center justify-between rounded-xl shadow-sm hover:shadow transition">
              {isAr ? "تحديث الإعلانات" : "Update Announcements"}{" "}
              {isAr ? <ArrowLeft className="h-4 w-4 text-gray-400" /> : <ArrowRight className="h-4 w-4 text-gray-400" />}
            </button>
          </div>
        </div>
      </div>

      {/* Pending Approvals */}
      {pendingDoctors && pendingDoctors.length > 0 && (
        <div className="pt-12">
          <h2 className="mb-6 text-xl font-bold text-gray-900">
            {dict.admin.pendingApprovals} ({pendingDoctors.length})
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {pendingDoctors.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
                <div>
                  <p className="font-bold text-gray-900">{dict.patient.drPrefix} {(doc.users as any).full_name}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {((isAr ? (doc.specialties as any)?.name_ar : (doc.specialties as any)?.name) || (doc.specialties as any)?.name)} · {(doc.users as any).email}
                  </p>
                  <p className="text-[10px] uppercase font-bold text-blue-500 mt-2">
                    {isAr ? "ترخيص:" : "Lic:"} {doc.license_number}
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <form action={approveProvider}>
                    <input type="hidden" name="providerId" value={doc.id} />
                    <button className="w-full rounded-lg bg-green-500 px-4 py-2 text-xs font-bold text-white hover:bg-green-600">
                      {isAr ? "قبول" : "Approve"}
                    </button>
                  </form>
                  <form action={rejectProvider} className="flex gap-2 items-center">
                    <input type="hidden" name="providerId" value={doc.id} />
                    <button className="rounded-lg bg-gray-100 text-gray-500 px-4 py-2 text-xs font-bold hover:bg-red-50 hover:text-red-600">
                      {isAr ? "رفض" : "Reject"}
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
