/**
 * Xuất dữ liệu demo hiện có của fe thành be/seed/data.json để CMS nhập (REQUIREMENTS F14e).
 * Chạy:  cd fe && NEXT_PUBLIC_DEMO_REFERENCE_IMAGES=1 npx tsx scripts/export-seed.ts
 * (bật cờ demo để lấy đủ 81 sản phẩm; ảnh không có giấy phép KHÔNG được xuất – thay bằng ảnh nhóm, đánh dấu needsRealPhoto)
 */
import fs from 'fs'
import path from 'path'
import { categories } from '@/data/categories'
import { occasions } from '@/data/occasions'
import { products } from '@/data/products'
import { TRUST_MARKS } from '@/data/trustMarks'
import { POLICY_LEAD, POLICY_SECTIONS, POLICY_TITLE, type PolicyItem } from '@/config/policyContent'
import { ALL_SLIDES } from '@/data/heroSlides'
import { PHOTOS } from '@/data/storeGallery'
import { USP_TEXTS } from '@/data/usps'
import { ABOUT_TEXTS } from '@/data/aboutTexts'

if (process.env.NEXT_PUBLIC_DEMO_REFERENCE_IMAGES !== '1') {
  console.error('Cần đặt NEXT_PUBLIC_DEMO_REFERENCE_IMAGES=1 để xuất đủ 81 sản phẩm.')
  process.exit(1)
}

/** Ảnh được phép đưa lên Cloudinary (docs/IMAGE_CREDITS.md). Mọi ảnh khác là ảnh tham khảo/chưa rõ nguồn → không xuất. */
const LICENSED = [/^\/images\/photos\//, /^\/images\/about\//, /^\/images\/brands\//, /^\/images\/cay-xanh-phong-thuy\/(?!imgi_)/, /^\/images\/hero\/hero-banner-5\.webp$/]
const isLicensed = (src: string) => LICENSED.some((re) => re.test(src))

/** Ảnh nhóm dùng khi tắt demo (bản có giấy phép) – categories đang ở chế độ demo nên đọc lại ảnh gốc */
const CATEGORY_IMAGE: Record<string, string> = {
  'hoa-tuoi': '/images/photos/flower-bouquet.webp',
  'trai-cay-tuoi': '/images/photos/fruit-fresh.webp',
  'thuc-duong': '/images/photos/nutrition.webp',
  'qua-tang': '/images/photos/mam-ngu-qua.webp',
  'nha-ngoc-an': '/images/photos/banh-bo.webp',
  'dung-cu-trong-cay': '/images/photos/plant-kim-tien.webp',
}

const img = (src: string, alt: string) => ({ src, alt })

const data = {
  categories: categories.map((c, i) => ({
    slug: c.id,
    name: c.name,
    hint: c.hint,
    slogan: c.slogan,
    icon: c.icon,
    note: c.note,
    hot: c.hot,
    order: i + 1,
    image: img(CATEGORY_IMAGE[c.id], `Ảnh nhóm ${c.name}`),
  })),
  subcategories: categories.flatMap((c) =>
    (c.subs ?? []).map((s, i) => ({ slug: s.id, name: s.name, category: c.id, parent: s.parent, order: i + 1, hot: s.hot })),
  ),
  occasions: occasions.map((o, i) => ({ slug: o.id, label: o.label, note: o.note, solemn: !!o.solemn, order: i + 1 })),
  products: products.map((p, i) => {
    const ok = p.images.filter(isLicensed)
    const needsRealPhoto = ok.length === 0
    return {
      slug: p.slug,
      name: p.name,
      category: p.category,
      sub: p.sub,
      alsoIn: p.alsoIn,
      goi: p.goi,
      recipients: p.recipients,
      occasions: p.occasions,
      price: p.price,
      unit: p.unit,
      images: (needsRealPhoto ? [CATEGORY_IMAGE[p.category]] : ok).map((src) =>
        img(src, needsRealPhoto ? `Ảnh minh họa nhóm ${categories.find((c) => c.id === p.category)?.name}` : p.name),
      ),
      imageFocus: needsRealPhoto ? undefined : p.imageFocus,
      imageZoom: needsRealPhoto ? undefined : p.imageZoom,
      origin: p.origin,
      ocopCertified: p.ocopCertified,
      certs: p.certs,
      certSample: p.certSample,
      homemade: p.homemade,
      featured: p.featured,
      signature: p.signature,
      short: p.short,
      description: p.description,
      originNote: p.originNote,
      needsRealPhoto,
      sortOrder: (i + 1) * 10,
    }
  }),
  heroSlides: ALL_SLIDES.map((s) => ({
    category: s.cat,
    tab: s.tab,
    titleLine1: s.title[0],
    titleLine2: s.title[1],
    subtitle: s.sub,
    description: s.desc,
    cta: s.cta,
    focus: s.focus,
    creditText: s.credit?.text,
    creditHref: s.credit?.href,
    image: s.image && isLicensed(s.image) ? img(s.image, s.alt) : undefined,
    alt: s.alt,
  })),
  about: {
    // Chữ đầu trang đang viết trực tiếp trong app/gioi-thieu/page.tsx
    hero: {
      titleLine1: 'Mỗi món quà',
      titleLine2: 'một lời Bình An',
      businessLines: ['Hoa & trái cây tươi', 'Dinh dưỡng, OCOP', 'Nông sản sạch, phát thải thấp', 'Cây xanh'],
      highlight: 'quà tặng, mâm cúng lễ',
      image: img('/images/photos/about-farmer.webp', 'Người nông dân Ngọc An cầm giỏ nông sản Việt vừa thu hoạch'),
    },
    usp: {
      title: 'Ba giá trị chúng tôi giữ gìn',
      lead: 'Mỗi món hàng đến tay khách đều được Ngọc An chọn với cùng một tiêu chí: hàng Việt, tươi lành, trao gửi trọn vẹn.',
      imageLarge: img('/images/photos/hero.webp', 'Nia trái cây Việt: xoài, thanh long, măng cụt, chôm chôm, bưởi bên bình cúc vạn thọ'),
      imageSmall: img('/images/photos/homemade-drinks.webp', 'Nước ép, sinh tố và yaourt nhà làm của Ngọc An'),
      items: USP_TEXTS,
    },
    gallery: PHOTOS.map((p) => img(p.src, p.alt)),
    trust: TRUST_MARKS.map((t) => ({ name: t.name, note: t.note, logo: img(t.src, t.name) })),
    texts: ABOUT_TEXTS,
  },
  policy: {
    title: POLICY_TITLE,
    lead: POLICY_LEAD,
    sections: POLICY_SECTIONS.map((s) => ({
      anchor: s.id,
      title: s.title,
      intro: s.intro,
      blocks: s.blocks.map((b) =>
        b.kind === 'list'
          ? {
              blockType: 'list',
              items: b.items.map((it: PolicyItem) => ({
                label: it.label,
                text: it.text,
                anchor: it.id,
                sub: it.sub?.map((x) => ({ label: x.label, text: x.text, anchor: x.id })),
              })),
            }
          : {
              blockType: 'table',
              caption: b.caption,
              head1: b.head[0],
              head2: b.head[1],
              rows: b.rows.map(([c1, c2]) => ({ c1, c2 })),
            },
      ),
    })),
  },
}

const out = path.resolve(process.cwd(), '../be/seed/data.json')
fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, JSON.stringify(data, null, 2) + '\n')
const missing = data.products.filter((p) => p.needsRealPhoto).length
console.log(`Đã xuất ${data.products.length} sản phẩm (${missing} món cần ảnh thật) → ${out}`)
