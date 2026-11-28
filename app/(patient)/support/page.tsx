import { HelpCircle } from "lucide-react"
import { getTranslations } from "@/lib/i18n/server"

export async function generateMetadata() {
  const { dict } = await getTranslations()
  return { title: dict.patient.supportTitle }
}

export default async function SupportPage() {
  const { dict } = await getTranslations()

  const faqs = [
    {
      q: dict.common.appName === "E7gzly"
        ? "How does the virtual queue work?"
        : "كيف يعمل الطابور الافتراضي؟",
      a: dict.common.appName === "E7gzly"
        ? "When you join a clinic's queue, you receive a real-time ticket number. You can monitor your position and estimated wait time remotely from anywhere. The clinic will notify you when it's almost your turn to arrive."
        : "عند انضمامك لطابور عيادة، تحصل على رقم تذكرة فوري. يمكنك متابعة مكانك ووقت الانتظار المتوقع عن بُعد من أي مكان. ستُخطر العيادة عندما يقترب دورك للحضور.",
    },
    {
      q: dict.common.appName === "E7gzly"
        ? "Can I join a queue if I'm not physically at the clinic?"
        : "هل يمكنني الانضمام للطابور إذا لم أكن في العيادة جسدياً؟",
      a: dict.common.appName === "E7gzly"
        ? "Yes! That's the whole point. Join from home and only travel to the clinic when your turn is approaching. Select 'On My Way' when joining so the clinic knows you're en route."
        : "نعم! هذا هو الهدف الأساسي. انضم من المنزل وسافر للعيادة فقط عندما يقترب دورك. اختر 'في الطريق' عند الانضمام حتى تعرف العيادة أنك قادم.",
    },
    {
      q: dict.common.appName === "E7gzly"
        ? "What happens if I miss my turn?"
        : "ماذا يحدث إذا فاتني دوري؟",
      a: dict.common.appName === "E7gzly"
        ? "If you are called but don't arrive within the clinic's grace period, you may be skipped or moved to the back of the line, depending on the clinic's policy. You'll receive a notification when you are called."
        : "إذا تم استدعاؤك ولم تصل خلال فترة السماح للعيادة، فقد يتم تخطيك أو نقلك إلى نهاية الطابور، حسب سياسة العيادة. ستتلقى إشعاراً عند استدعائك.",
    },
    {
      q: dict.common.appName === "E7gzly"
        ? "Can I join multiple queues at once?"
        : "هل يمكنني الانضمام لأكثر من طابور في نفس الوقت؟",
      a: dict.common.appName === "E7gzly"
        ? "No. To prevent spam and ensure fairness, our platform strictly limits patients to one active queue entry at any given time."
        : "لا. لمنع الإساءة وضمان العدالة، يقتصر النظام على إدخال طابور نشط واحد فقط لكل مريض في أي وقت.",
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{dict.patient.supportTitle}</h1>
        <p className="mt-1 text-gray-500">{dict.patient.supportSubtitle}</p>
      </div>

      <div className="rounded-2xl bg-white shadow-sm ring-1 ring-gray-100 overflow-hidden">
        <div className="p-6 sm:p-8">
          <div className="flex items-center gap-3 border-b border-gray-100 pb-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600">
              <HelpCircle className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">{dict.patient.faqTitle}</h2>
          </div>
          
          <div className="divide-y divide-gray-50">
            {faqs.map((faq, i) => (
              <div key={i} className="py-5">
                <h3 className="font-semibold text-gray-900">{faq.q}</h3>
                <p className="mt-2 text-sm text-gray-600 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-xl bg-gray-50 p-6 text-center">
            <p className="text-sm font-medium text-gray-900">{dict.patient.stillNeedHelp}</p>
            <p className="mt-1 text-sm text-gray-500">{dict.patient.contactSupport}</p>
            <a href="mailto:support@e7gzly.com" className="font-semibold text-blue-600 hover:text-blue-700 text-sm mt-3 inline-block">
              support@e7gzly.com
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
