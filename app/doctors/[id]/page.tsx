// @ts-nocheck
import { createServer } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import Navbar from "@/components/queue/Navbar"
import JoinQueueButton from "@/components/queue/JoinQueueButton"
import AvailableDaysPicker from "@/components/reservations/AvailableDaysPicker"
import MyReservationCard from "@/components/reservations/MyReservationCard"
import { getAvailableDays, getMyReservations } from "@/actions/reservations"
import { MapPin, Star, GraduationCap, Globe, Award, UserCircle, CalendarDays, Clock } from "lucide-react"
import { getTranslations } from "@/lib/i18n/server"

export async function generateMetadata() {
  const { dict, locale } = await getTranslations()
  return {
    title: locale === "ar" ? "ملف الطبيب" : "Doctor Profile",
    description: locale === "ar" ? "عرض حالة الطابور والانضمام." : "View queue status and join.",
    keywords: [dict.common.appName],
  }
}

export default async function DoctorProfilePage({ params }) {
  const [{ id: providerId }, supabase, { dict, locale, dir }] = await Promise.all([
    params,
    createServer(),
    getTranslations(),
  ])
  const isAr = locale === "ar"
  const today = new Date().toISOString().split("T")[0]

  const { data: provider } = await supabase
    .from("providers")
    .select("*, users(full_name, avatar_url, email), specialties(name, name_ar)")
    .eq("id", providerId)
    .eq("is_verified", true)
    .single()

  if (!provider) notFound()

  const user = provider.users
  const specialty = provider.specialties
  const specialtyName = (isAr ? specialty?.name_ar : specialty?.name) || specialty?.name || (isAr ? "متخصص" : "Specialist")

  const { data: queue } = await supabase
    .from("queues")
    .select("*, doctor_schedules(max_active, end_time, break_start, break_end)")
    .eq("provider_id", providerId)
    .eq("date", today)
    .maybeSingle()

  const { data: reviews } = await supabase
    .from("reviews")
    .select("rating, comment, created_at, users!reviews_patient_id_fkey(full_name, avatar_url)")
    .eq("provider_id", providerId)
    .order("created_at", { ascending: false })
    .limit(5)

  let waitingCount = 0
  let atClinicCount = 0
  let nextTicketNumber = 1
  if (queue) {
    waitingCount = queue.waiting_count || 0
    atClinicCount = queue.at_clinic_count || 0
    nextTicketNumber = (queue.current_number || 0) + 1
  }

  const schedule = queue?.doctor_schedules
  const maxActive = schedule?.max_active || 33
  const estimatedWait = waitingCount * (queue?.avg_duration || 10)
  const isFull = waitingCount >= maxActive

  const isOpen = queue?.status === "open"

  const { data: { user: authUser } } = await supabase.auth.getUser()

  let authUserRole = null
  if (authUser) {
    const { data: authProfile } = await supabase.from("users").select("role").eq("id", authUser.id).single()
    authUserRole = authProfile?.role
  }
  const isProvider = authUserRole === "provider"

  let canJoin = isOpen && !isFull && !!authUser && !isProvider
  let disabledReason = ""
  if (!authUser) disabledReason = isAr ? "قم بتسجيل الدخول للحجز" : "Sign in to join the queue"
  else if (!queue) disabledReason = isAr ? "لا يوجد طابور مفتوح اليوم" : "No queue open today"
  else if (queue.status === "paused") disabledReason = isAr ? "الطابور في استراحة مؤقتة" : "Queue is temporarily on break"
  else if (queue.status === "closed") disabledReason = dict.queue.queueClosed
  else if (isFull) disabledReason = isAr ? "الطابور مكتمل" : "Queue is full"
  else if (isProvider) disabledReason = isAr ? "لا يمكن للأطباء الانضمام للطابور" : "Doctors cannot join queues"

  const [availableDays, myReservations] = await Promise.all([
    getAvailableDays(providerId),
    authUser ? getMyReservations() : Promise.resolve([]),
  ])
  const myDoctorReservations = myReservations.filter(r => r.providerId === providerId)
    .filter(r => ["pending", "confirmed", "converted"].includes(r.status))

  const placeholderImg = "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=150&h=150&fit=crop"
  const currentServingText = queue?.current_serving ? `#${queue.current_serving}` : "—"

  return (
    <div className="bg-white min-h-screen pb-24" dir={dir}>
      <Navbar />

      <main className="mx-auto max-w-7xl px-6 pt-12">
        <div className="grid gap-16 lg:grid-cols-5">
          {/* Left Column */}
          <div className="lg:col-span-3 space-y-12">
            <div className="flex flex-col sm:flex-row gap-8 items-start">
              <div className="h-32 w-32 shrink-0 rounded-3xl overflow-hidden shadow-lg border border-gray-100">
                <img src={user?.avatar_url || placeholderImg} alt={user?.full_name || "Doctor"} className="h-full w-full object-cover" />
              </div>
              <div className="mt-2">
                <div className="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 mb-3">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-blue-600">
                    {specialtyName}
                  </span>
                </div>
                <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
                  {dict.patient.drPrefix} {user?.full_name}
                </h1>
                <p className="flex items-center gap-2 mt-3 text-sm text-gray-500 font-medium">
                  <MapPin className="h-4 w-4" /> {provider.clinic_address || provider.city || (isAr ? "موقع العيادة" : "Clinic Location")}
                </p>
              </div>
            </div>

            <div className="pt-8 border-t border-gray-100">
              <h2 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-4">
                {isAr ? "نبذة عن الطبيب" : "About the Doctor"}
              </h2>
              <p className="text-[15px] leading-relaxed text-gray-600">
                {provider.bio || (isAr
                  ? `د. ${user?.full_name} طبيب متخصص بخبرة تتجاوز ${provider.years_of_experience} سنة في تقديم الرعاية الصحية بأسلوب علمي متكامل يجمع بين أحدث التقنيات والخبرة السريرية.`
                  : `Dr. ${user?.full_name} is a board-certified specialist with over ${provider.years_of_experience} years of experience delivering comprehensive medical care.`)}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-gray-50 rounded-2xl p-5">
                <GraduationCap className="h-5 w-5 text-blue-600 mb-3" />
                <p className="text-[10px] font-bold text-gray-400 uppercase">{isAr ? "التعليم" : "Education"}</p>
                <p className="font-semibold text-sm text-gray-900 mt-1">{isAr ? "طب معتمد" : "Board Certified"}</p>
              </div>
              <div className="bg-gray-50 rounded-2xl p-5">
                <Globe className="h-5 w-5 text-blue-600 mb-3" />
                <p className="text-[10px] font-bold text-gray-400 uppercase">{isAr ? "اللغات" : "Languages"}</p>
                <p className="font-semibold text-sm text-gray-900 mt-1">{isAr ? "عربي، إنجليزي" : "Arabic, English"}</p>
              </div>
              <div className="bg-gray-50 rounded-2xl p-5">
                <Award className="h-5 w-5 text-blue-600 mb-3" />
                <p className="text-[10px] font-bold text-gray-400 uppercase">{isAr ? "الخبرة" : "Experience"}</p>
                <p className="font-semibold text-sm text-gray-900 mt-1">
                  {provider.years_of_experience}+ {isAr ? "سنوات" : "years"}
                </p>
              </div>
            </div>

            <div className="pt-8 border-t border-gray-100">
              <h2 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-4">
                {isAr ? "آراء المرضى" : "Patient Reviews"}
              </h2>
              {(!reviews || reviews.length === 0) ? (
                <div className="rounded-3xl border border-gray-100 bg-gray-50 p-8 text-center">
                  <p className="text-sm font-medium text-gray-500">{dict.patient.noReviewsYet}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {reviews.map((rev: any, idx: number) => (
                    <div key={idx} className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
                      <div className="flex gap-1 mb-3">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`h-3 w-3 ${i < rev.rating ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"}`} />
                        ))}
                      </div>
                      <p className="text-sm font-medium text-gray-800 leading-relaxed mb-4">
                        &quot;{rev.comment}&quot;
                      </p>
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full overflow-hidden bg-gray-100 border border-gray-200 flex items-center justify-center">
                          {rev.users?.avatar_url ? (
                            <img src={rev.users.avatar_url} alt="Profile" className="h-full w-full object-cover" />
                          ) : (
                            <UserCircle className="h-full w-full text-gray-400" />
                          )}
                        </div>
                        <p className="text-xs font-semibold text-gray-500">
                          {rev.users?.full_name || (isAr ? "مريض موثق" : "Verified Patient")}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Queue + Reservations */}
          <div className="lg:col-span-2 space-y-4">
            <div className="rounded-[2rem] bg-blue-50/50 p-8 shadow-sm ring-1 ring-gray-100">
              <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${isOpen ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-green-700">
                    {dict.home.liveQueueBadge}
                  </span>
                </div>
                <div className="rounded-full bg-white px-3 py-1 text-[10px] font-bold text-gray-400 border border-gray-100 shadow-sm">
                  {isAr ? "الآن" : "NOW"}
                </div>
              </div>

              <div className="text-center py-6">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-gray-400 mb-2">
                  {dict.patient.currentNumber}
                </p>
                <h2 className="text-7xl font-black tracking-tighter text-blue-600">
                  {currentServingText}
                </h2>
              </div>

              <div className="grid grid-cols-3 gap-3 mt-8 mb-8">
                <div className="bg-white rounded-2xl p-4 text-center shadow-sm border border-gray-100">
                  <p className="text-2xl font-bold text-gray-900">{waitingCount}</p>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mt-1">
                    {dict.queue.waitingPatients}
                  </p>
                </div>
                <div className="bg-green-50 rounded-2xl p-4 text-center shadow-sm border border-green-100">
                  <p className="text-2xl font-bold text-green-700">{atClinicCount}</p>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-green-400 mt-1">
                    {isAr ? "في العيادة" : "At Clinic"}
                  </p>
                </div>
                <div className="bg-blue-50 rounded-2xl p-4 text-center shadow-sm border border-blue-100">
                  <p className="text-2xl font-bold text-blue-700">
                    ~{estimatedWait}<span className="text-sm font-medium"> {dict.common.minuteShort}</span>
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-blue-400 mt-1">
                    {dict.doctors.approxWaitTime}
                  </p>
                </div>
              </div>

              {isOpen && (
                <div className="bg-white rounded-2xl p-4 mb-4 border border-gray-100 text-center shadow-sm">
                  <p className="text-xs font-bold text-gray-400 mb-1">
                    {isAr ? "رقم تذكرتك بعد الحجز" : "Your Ticket Number After Booking"}
                  </p>
                  <p className="text-3xl font-black text-gray-900">#{nextTicketNumber}</p>
                </div>
              )}

              {queue && (
                <div className="mt-4">
                  <JoinQueueButton
                    queueId={queue.id}
                    disabled={!canJoin}
                    disabledReason={disabledReason}
                  />
                </div>
              )}
              <p className="text-[10px] text-center text-gray-400 mt-4 px-4 leading-relaxed">
                {isAr
                  ? "احجز مكانك وستصلك إشعار عند اقتراب دورك."
                  : "Reserve your spot and we'll notify you when your turn approaches."}
              </p>
            </div>

            {!isProvider && (
              <div className="rounded-[1.5rem] border border-gray-100 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-5">
                  <div className="h-9 w-9 rounded-xl bg-blue-600 flex items-center justify-center shrink-0">
                    <CalendarDays className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">
                      {isAr ? "حجز مسبق" : "Advance Booking"}
                    </h3>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {isAr ? "احجز موعدك في الأيام القادمة" : "Book your visit for upcoming days"}
                    </p>
                  </div>
                </div>

                {myDoctorReservations.length > 0 && (
                  <div className="mb-5 space-y-3">
                    <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                      {dict.patient.upcomingReservations}
                    </p>
                    {myDoctorReservations.map(r => (
                      <MyReservationCard
                        key={r.id}
                        reservation={r}
                        doctorName={`${dict.patient.drPrefix} ${user?.full_name}`}
                        specialty={specialtyName}
                      />
                    ))}
                  </div>
                )}

                {availableDays.length > 0 ? (
                  <AvailableDaysPicker
                    providerId={providerId}
                    availableDays={availableDays}
                  />
                ) : (
                  <div className="rounded-2xl bg-gray-50 border border-gray-100 p-5 text-center">
                    <Clock className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-gray-500">
                      {isAr ? "الحجز المسبق غير متاح حالياً" : "Advance booking is not available right now"}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {isAr ? "تابع الطابور المباشر أعلاه" : "Follow the live queue above"}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
