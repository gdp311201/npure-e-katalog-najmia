import { NextRequest, NextResponse } from 'next/server'
import { getAdminSupabase } from '@/lib/admin-supabase'

type PricingItem = {
  slug: string
  name: string
  variant: string | null
  netto: string | null
  image_url_1: string | null
  current_price: number
  compare_at_price: number | null
  display_price: number | null
  so_price: number | null
}

// GET: list visible products with pricing data
export async function GET(req: NextRequest) {
  try {
    const supabase = getAdminSupabase()
    const { searchParams } = new URL(req.url)
    const variant = searchParams.get('variant')
    const withDiscount = searchParams.get('discount') === 'true'

    let query = supabase
      .from('v_catalog_products')
      .select(
        'slug, name, variant, netto, current_price, compare_at_price, display_price, so_price, image_url_1'
      )
      .order('variant', { ascending: true })
      .order('name', { ascending: true })

    if (variant && variant !== 'all') {
      query = query.eq('variant', variant)
    }
    if (withDiscount) {
      query = query.not('compare_at_price', 'is', null)
    }

    const { data, error } = await query

    if (error) {
      console.error('Pricing list error:', error.message)
      return NextResponse.json({ error: 'Database error' }, { status: 500 })
    }

    return NextResponse.json({ data: data || [] })
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error'
    return NextResponse.json(
      { error: `Server error: ${msg}` },
      { status: 500 }
    )
  }
}

// PATCH: batch update display_price and/or compare_at_price
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json()
    const { updates } = body as {
      updates: {
        slug: string
        display_price?: number | null
        compare_at_price?: number | null
      }[]
    }

    if (!Array.isArray(updates) || updates.length === 0) {
      return NextResponse.json(
        { error: 'updates array wajib diisi' },
        { status: 400 }
      )
    }

    const supabase = getAdminSupabase()
    const results: { slug: string; ok: boolean; error?: string }[] = []

    for (const u of updates) {
      if (!u.slug) continue

      const updateFields: Record<string, number | null> = {}

      // display_price
      if ('display_price' in u) {
        const val = u.display_price
        if (val !== null && (typeof val !== 'number' || isNaN(val) || val < 0)) {
          results.push({
            slug: u.slug,
            ok: false,
            error: 'display_price harus angka ≥ 0 atau null',
          })
          continue
        }
        updateFields.display_price = val
      }

      // compare_at_price
      if ('compare_at_price' in u) {
        const val = u.compare_at_price
        if (val !== null && (typeof val !== 'number' || isNaN(val) || val < 0)) {
          results.push({
            slug: u.slug,
            ok: false,
            error: 'compare_at_price harus angka ≥ 0 atau null',
          })
          continue
        }
        updateFields.compare_at_price = val
      }

      if (Object.keys(updateFields).length === 0) {
        results.push({ slug: u.slug, ok: true })
        continue
      }

      const { error } = await supabase
        .from('catalog_products')
        .update(updateFields)
        .eq('slug', u.slug)

      results.push({
        slug: u.slug,
        ok: !error,
        error: error?.message,
      })
    }

    return NextResponse.json({ ok: true, results })
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error'
    return NextResponse.json(
      { error: `Server error: ${msg}` },
      { status: 500 }
    )
  }
}
