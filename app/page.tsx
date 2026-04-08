import { redirect } from 'next/navigation'
import { getServerSession } from '@/lib/auth'

export default async function RedirectDashboard() {
  const session = await getServerSession()
  if (session) {
    redirect('/dashboard')
  } else {
    redirect('/login')
  }
}
