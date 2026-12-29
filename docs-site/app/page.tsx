'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function RootRedirectPage() {
  const router = useRouter()
  useEffect(() => {
    router.replace('/docs/')
  }, [router])

  return (
    <main className="root-redirect">
      <p>正在进入 Jing UI 文档…</p>
      <Link href="/docs/">点击这里直接打开文档</Link>
    </main>
  )
}
