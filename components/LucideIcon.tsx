'use client'

import * as Icons from 'lucide-react'
import { LucideProps } from 'lucide-react'

interface LucideIconProps extends LucideProps {
  name: string
}

export default function LucideIcon({ name, ...props }: LucideIconProps) {
  // @ts-ignore
  const Icon = Icons[name] || Icons.HelpCircle

  return <Icon {...props} />
}
