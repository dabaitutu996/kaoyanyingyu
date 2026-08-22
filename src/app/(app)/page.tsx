import { redirect } from 'next/navigation'
import { PaperLibrary } from '@/components/home/PaperLibrary'
import { MarketingHome } from '@/components/home/MarketingHome'
import type { ExamType } from '@/lib/exam-set'
import { getSessionUser } from '@/lib/session'

export default async function PaperLibraryPage() {
  const user = await getSessionUser()
  
  if (!user) {
    return <MarketingHome />
  }
  
  if (!user.targetExam) {
    redirect('/onboarding')
  }

  return <PaperLibrary defaultExam={user.targetExam as ExamType} />
}
