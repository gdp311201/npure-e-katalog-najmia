'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Sparkles } from 'lucide-react'

type NewReleaseProduct = {
  slug: string
  name: string
  image_url_1: string | null
}

export function NewReleaseMarquee() {
  const [products, setProducts] = useState<NewReleaseProduct[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/new-releases')
      .then((res) => res.json())
      .then((data) => {
        setProducts(data.data || [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  // Auto-hide: no products or still loading
  if (loading || products.length === 0) return null

  // Duplicate items 2x for seamless loop (translateX -50%)
  const items = [...products, ...products]

  // Dynamic duration: 8s per unique product, min 16s
  const duration = Math.max(products.length * 8, 16)

  return (
    <div className="sticky top-14 z-30 border-b border-border/40 shadow-sm bg-gradient-to-r from-amber-50/40 via-white to-white">
      <div className="flex items-center">
        {/* Fixed label — "NEW!!" with pulsing Sparkles */}
        <div
          className="shrink-0 flex items-center gap-1 px-2.5 py-2.5 text-primary-foreground"
          style={{ backgroundColor: 'var(--theme-primary)' }}
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0 animate-pulse" />
          <span className="text-[10px] font-bold uppercase tracking-wider">
            NEW!!
          </span>
        </div>

        {/* Marquee scroll area */}
        <div className="overflow-hidden flex-1 py-2">
          <div
            className="flex gap-2 w-max animate-marquee"
            style={
              {
                '--marquee-duration': `${duration}s`,
              } as React.CSSProperties
            }
          >
            {items.map((p, idx) => (
              <Link
                key={`${p.slug}-${idx}`}
                href={`/produk/${p.slug}`}
                className="flex items-center gap-2 shrink-0 rounded-lg bg-secondary/40 px-2.5 py-1.5 transition hover:bg-secondary/70 hover:shadow-sm active:scale-95"
              >
                {p.image_url_1 && (
                  <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-md bg-secondary">
                    <Image
                      src={p.image_url_1}
                      alt={p.name}
                      fill
                      sizes="32px"
                      className="object-cover"
                    />
                  </div>
                )}
                <span className="text-xs font-medium text-foreground truncate max-w-[100px]">
                  {p.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
