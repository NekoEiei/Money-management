import type { Metadata } from 'next'
import './globals.css'
import './glass-theme.css'

export const metadata: Metadata = {
  title: 'Neon Street Money',
  description: 'ระบบจัดการการเงินส่วนตัว — บันทึกรายรับรายจ่าย วิเคราะห์การเงิน',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="th" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  )
}
