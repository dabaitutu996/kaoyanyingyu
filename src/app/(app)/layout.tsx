import { TopNav } from '@/components/shared/TopNav'
import { BottomBar } from '@/components/shared/BottomBar'
import { getSessionUser } from '@/lib/session'

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getSessionUser()

  return (
    <div className="bg-neutral-50 min-h-screen text-neutral-900 flex flex-col">
      <TopNav user={user} />
      <div className="flex-grow pt-14 md:pt-16 pb-16 md:pb-8">
        {children}
      </div>
      <BottomBar />
    </div>
  )
}
