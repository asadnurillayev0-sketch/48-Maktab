import { useEffect, useRef } from 'react'

// Qor uyiladigan joylar va uyumning eng baland nuqtasi (px)
const JOYLAR = '.feature-card, .person-card, .admin-card, .footer'
const QADAM = 6 // uyum ustuni kengligi
const TEZLIK = 1 // uyilish tezligi (2 = ikki barobar tez)

type Zarra = { x: number; y: number; vx: number; vy: number; r: number; umr: number }

export default function QorUyumi() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const uyumlar = new WeakMap<Element, number[]>()
    let joylar: Element[] = []
    let zarralar: Zarra[] = []
    let koptok = 0 // qo'ldagi koptok radiusi
    let bosilgan = false
    let mx = -100, my = -100, vx = 0, vy = 0
    let kadr = 0, raf = 0

    const olcham = () => {
      const d = window.devicePixelRatio || 1
      canvas.width = window.innerWidth * d
      canvas.height = window.innerHeight * d
      ctx.setTransform(d, 0, 0, d, 0, 0)
    }

    const sochish = (x: number, y: number, soni: number, kuch: number) => {
      for (let i = 0; i < soni && zarralar.length < 400; i++) {
        zarralar.push({
          x, y,
          vx: (Math.random() - 0.5) * kuch + vx * 0.2,
          vy: -Math.random() * kuch * 0.7,
          r: 1 + Math.random() * 2.5,
          umr: 1,
        })
      }
    }

    // Sichqoncha atrofidagi qorni olib tashlaydi, olingan miqdorni qaytaradi
    const kurash = (x: number, y: number) => {
      let olindi = 0
      for (const el of joylar) {
        const h = uyumlar.get(el)
        if (!h) continue
        const b = el.getBoundingClientRect()
        if (x < b.left - 20 || x > b.right + 20) continue
        h.forEach((v, i) => {
          const cx = b.left + i * QADAM
          if (v > 1 && Math.abs(cx - x) < 22 && y > b.top - v - 14 && y < b.top + 12) {
            const q = Math.min(v, 5)
            h[i] -= q
            olindi += q
          }
        })
      }
      return olindi
    }

    const harakat = (e: PointerEvent) => {
      vx = e.clientX - mx
      vy = e.clientY - my
      mx = e.clientX
      my = e.clientY
      const olindi = kurash(mx, my)
      if (!olindi) return
      if (bosilgan) koptok = Math.min(34, Math.sqrt(koptok * koptok + olindi * 1.5))
      else sochish(mx, my, Math.ceil(olindi / 4), 6)
    }

    const bosish = (e: PointerEvent) => {
      mx = e.clientX
      my = e.clientY
      const olindi = kurash(mx, my)
      if (!olindi) return
      e.preventDefault() // matn belgilanib qolmasin
      bosilgan = true
      koptok = 8
    }

    // Qo'yib yuborilganda koptok sochilib yo'qoladi
    const qoyish = () => {
      if (koptok) sochish(mx, my, Math.round(koptok * 3), 9)
      bosilgan = false
      koptok = 0
    }

    const chizish = () => {
      if (kadr++ % 30 === 0) joylar = Array.from(document.querySelectorAll(JOYLAR))
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      const tepa = Math.max(0, document.querySelector('.navbar')?.getBoundingClientRect().bottom ?? 0)

      for (const el of joylar) {
        const b = el.getBoundingClientRect()
        const n = Math.floor(b.width / QADAM) + 1
        let h = uyumlar.get(el)
        if (!h || h.length !== n) {
          h = new Array(n).fill(0)
          uyumlar.set(el, h)
        }
        const chek = el.classList.contains('footer') ? 45 : 18

        // yangi qor tushishi
        for (let k = 0; k < Math.ceil((n / 40) * TEZLIK); k++) {
          const i = Math.floor(Math.random() * n)
          const qirra = Math.min(1, Math.min(i, n - 1 - i) / 5 + 0.15) // chetlari past
          for (let j = i - 2; j <= i + 2; j++) {
            if (j >= 0 && j < n && h[j] < chek * qirra) h[j] += Math.abs(j - i) < 2 ? 0.35 : 0.15
          }
        }

        if (b.top < tepa + 4 || b.top > window.innerHeight + 50) continue

        ctx.beginPath()
        ctx.moveTo(b.left + 4, b.top + 2)
        for (let i = 1; i < n - 1; i++) {
          const silliq = (h[i - 1] + h[i] * 2 + h[i + 1]) / 4
          ctx.lineTo(b.left + i * QADAM, b.top + 2 - silliq)
        }
        ctx.lineTo(b.right - 4, b.top + 2)
        ctx.closePath()
        const rang = ctx.createLinearGradient(0, b.top - chek, 0, b.top + 2)
        rang.addColorStop(0, '#ffffff')
        rang.addColorStop(1, '#b9d2f5')
        ctx.fillStyle = rang
        ctx.fill()
      }

      zarralar = zarralar.filter((z) => z.umr > 0)
      for (const z of zarralar) {
        z.x += z.vx
        z.y += z.vy
        z.vy += 0.25
        z.umr -= 0.018
        ctx.globalAlpha = Math.max(0, z.umr)
        ctx.fillStyle = '#eef5ff'
        ctx.beginPath()
        ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1

      if (koptok) {
        const g = ctx.createRadialGradient(mx - koptok * 0.35, my - koptok * 0.35, 1, mx, my, koptok)
        g.addColorStop(0, '#ffffff')
        g.addColorStop(1, '#9fbbe6')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(mx, my, koptok, 0, Math.PI * 2)
        ctx.fill()
      }

      raf = requestAnimationFrame(chizish)
    }

    olcham()
    chizish()
    window.addEventListener('resize', olcham)
    window.addEventListener('pointermove', harakat)
    window.addEventListener('pointerdown', bosish)
    window.addEventListener('pointerup', qoyish)
    window.addEventListener('pointercancel', qoyish)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', olcham)
      window.removeEventListener('pointermove', harakat)
      window.removeEventListener('pointerdown', bosish)
      window.removeEventListener('pointerup', qoyish)
      window.removeEventListener('pointercancel', qoyish)
    }
  }, [])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 45 }}
    />
  )
}