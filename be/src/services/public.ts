import { collections } from '@/lib/db'
import { absoluteUrl } from '@/lib/revalidate'
import type { ContentSlug } from '@/lib/types'
import type { PolicyData } from '@/schemas/content'
import { getContent, type ContentReadOpts } from './content'
import { getMediaMap, type MediaView } from './media'

/**
 * Dữ liệu công khai cho fe (GET /api/public/…), trả sẵn đúng kiểu fe dùng
 * (CatalogData trong fe/lib/catalog.ts, HeroSlide/AboutContent/PolicyContent trong fe/types/content.ts).
 * Đổi hình dạng ở đây thì phải sửa fe/lib/cms.ts.
 */

const strip = <T extends Record<string, unknown>>(o: T) =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== false && !(Array.isArray(v) && !v.length))) as T

export async function publicCatalog() {
  const { categories, subcategories, occasions, products } = await collections()
  const [cats, subs, occs, prods] = await Promise.all([
    categories.find().sort({ order: 1 }).toArray(),
    subcategories.find().sort({ order: 1 }).toArray(),
    occasions.find().sort({ order: 1 }).toArray(),
    products.find({ active: true }).sort({ sortOrder: 1, name: 1 }).toArray(),
  ])
  const media = await getMediaMap([...cats.map((c) => c.image), ...prods.flatMap((p) => p.images)])
  const url = (id: string) => {
    const m = media.get(id)
    return m ? absoluteUrl(m.url) : undefined
  }

  return {
    categories: cats.map((c) => {
      const s = subs.filter((x) => x.category === c.slug).map((x) => strip({ id: x.slug, name: x.name, parent: x.parent, hot: x.hot || undefined }))
      return strip({ id: c.slug, name: c.name, hint: c.hint, slogan: c.slogan, image: url(c.image) ?? '', icon: c.icon, note: c.note, hot: c.hot || undefined, subs: s })
    }),
    occasions: occs.map((o) => strip({ id: o.slug, label: o.label, note: o.note, solemn: o.solemn })),
    products: prods.flatMap((p) => {
      const images = p.images.map(url).filter((u): u is string => !!u)
      if (!images.length) return []
      return [
        {
          ...strip({
            id: p._id.toHexString(),
            slug: p.slug,
            name: p.name,
            category: p.category,
            sub: p.sub,
            alsoIn: p.alsoIn,
            unit: p.unit,
            imageFocus: p.imageFocus,
            imageZoom: p.imageZoom,
            origin: p.origin,
            certs: p.certs,
            certSample: p.certSample,
            goi: p.goi,
            recipients: p.recipients,
            homemade: p.homemade,
            featured: p.featured,
            signature: p.signature,
            giftBasket: p.giftBasket,
            short: p.short,
            description: p.description,
            originNote: p.originNote,
          }),
          occasions: p.occasions,
          images,
          price: p.price,
          ocopCertified: p.ocopCertified,
        },
      ]
    }),
  }
}

const imageRef = (m: MediaView | undefined, fallbackAlt = '') => (m ? { src: absoluteUrl(m.url), alt: m.alt || fallbackAlt } : undefined)

async function publicHero(opts?: ContentReadOpts) {
  const data = await getContent('home-hero', opts)
  if (!data) return []
  const { categories } = await collections()
  const cats = new Map((await categories.find().toArray()).map((c) => [c.slug, c]))
  const media = await getMediaMap([...data.slides.flatMap((s) => (s.image ? [s.image] : [])), ...[...cats.values()].map((c) => c.image)])
  return data.slides.flatMap((s, i) => {
    const cat = cats.get(s.category)
    if (!cat) return []
    const img = imageRef(s.image ? media.get(s.image) : undefined, s.tab) ?? imageRef(media.get(cat.image), cat.name)
    if (!img) return []
    return [
      strip({
        cat: s.category,
        loai: s.sub,
        tab: s.tab,
        title: [s.titleLine1, s.titleLine2 ?? ''],
        sub: s.subtitle,
        desc: s.description,
        cta: s.cta,
        image: img.src,
        alt: img.alt,
        focus: s.focus,
        credit: s.creditText && s.creditHref ? { text: s.creditText, href: s.creditHref } : undefined,
        // Vị trí slide trong CMS – trình sửa trên giao diện dùng để ghi đúng slide
        ref: opts?.draft ? i : undefined,
      }),
    ]
  })
}

async function publicAbout(opts?: ContentReadOpts) {
  const a = await getContent('about-page', opts)
  if (!a) return null
  const media = await getMediaMap([a.hero.image, a.usp.imageLarge, a.usp.imageSmall, ...a.gallery, ...a.trust.map((t) => t.logo)])
  const ref = (id: string) => imageRef(media.get(id)) ?? { src: '', alt: '' }
  return {
    hero: { ...strip({ titleLine1: a.hero.titleLine1, titleLine2: a.hero.titleLine2, highlight: a.hero.highlight }), businessLines: a.hero.businessLines, image: ref(a.hero.image) },
    usp: { ...strip({ title: a.usp.title, lead: a.usp.lead }), imageLarge: ref(a.usp.imageLarge), imageSmall: ref(a.usp.imageSmall), items: a.usp.items },
    gallery: a.gallery.map(ref).filter((g) => g.src),
    trust: a.trust.flatMap((t, i) => {
      const m = media.get(t.logo)
      return m ? [{ id: `mark-${i + 1}`, name: t.name, note: t.note, src: absoluteUrl(m.url), width: m.width || 240, height: m.height || 120 }] : []
    }),
    texts: a.texts ? strip({ ...a.texts }) : {},
  }
}

type Line = NonNullable<Extract<PolicyData['sections'][number]['blocks'][number], { blockType: 'list' }>['items']>[number]
const policyItem = (it: Line | Omit<Line, 'sub'>): Record<string, unknown> =>
  strip({ label: it.label, text: it.text, id: it.anchor, sub: 'sub' in it && it.sub?.length ? it.sub.map(policyItem) : undefined })

async function publicPolicy(opts?: ContentReadOpts) {
  const p = await getContent('policy-page', opts)
  if (!p) return null
  return {
    title: p.title,
    lead: p.lead,
    sections: p.sections.map((s) =>
      ({
        ...strip({ id: s.anchor, title: s.title, intro: s.intro }),
        blocks: s.blocks.map((b) =>
          b.blockType === 'list'
            ? { kind: 'list', items: b.items.map(policyItem) }
            : { kind: 'table', caption: b.caption, head: [b.head1, b.head2], rows: b.rows.map((r) => [r.c1, r.c2]) },
        ),
      }),
    ),
  }
}

/** opts.draft: đọc bản nháp (nếu có) – chỉ cho trang xem trước trong trình sửa trên giao diện */
export async function publicContent(slug: ContentSlug, opts?: ContentReadOpts) {
  if (slug === 'home-hero') return publicHero(opts)
  if (slug === 'about-page') return publicAbout(opts)
  return publicPolicy(opts)
}
