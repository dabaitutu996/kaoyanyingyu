import { notFound } from 'next/navigation'
import { ReaderShell } from '@/components/reader/ReaderShell'
import { resolvePaperByUrl } from '@/lib/paper-resolver'

export default async function ReaderPage({
  params,
}: {
  params: Promise<{ year: string; exam: string; section: string }>
}) {
  const { year, exam, section } = await params
  const paper = await resolvePaperByUrl(year, exam, section)
  if (!paper) notFound()

  return <ReaderShell paperId={paper.id} />
}
