import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

/**
 * Buat tekstur kanvas batik pesisiran Cirebon (Mega Mendung, Singaan, Kawung, Parang, Truntum, Wadasan)
 * lengkap dengan serat tenun halus untuk dirender di atas kain 3D Three.js.
 */
function createProceduralBatikCanvas(motif = 'mega', c1 = '#4a3222', c2 = '#d7b892') {
  const size = 1024
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  // Dasar kain hangat + gradasi cahaya studio halus
  const bgGrad = ctx.createLinearGradient(0, 0, size, size)
  bgGrad.addColorStop(0, c1)
  bgGrad.addColorStop(1, c1)
  ctx.fillStyle = bgGrad
  ctx.fillRect(0, 0, size, size)

  // Serat tenun halus (woven warp & weft)
  ctx.save()
  ctx.globalAlpha = 0.045
  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 1
  for (let i = 0; i < size; i += 6) {
    ctx.beginPath()
    ctx.moveTo(i, 0)
    ctx.lineTo(i, size)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(0, i)
    ctx.lineTo(size, i)
    ctx.stroke()
  }
  ctx.restore()

  ctx.save()
  ctx.strokeStyle = c2
  ctx.fillStyle = c2
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  const drawCloudRow = (yBase, scale, flip = 1) => {
    const layers = [
      { dy: 0, width: 22 * scale, alpha: 0.16 },
      { dy: -7 * scale, width: 14 * scale, alpha: 0.28 },
      { dy: -13 * scale, width: 8 * scale, alpha: 0.45 },
      { dy: -18 * scale, width: 3.5 * scale, alpha: 0.68 },
    ]
    layers.forEach((layer) => {
      ctx.save()
      ctx.globalAlpha = layer.alpha
      ctx.lineWidth = layer.width
      ctx.beginPath()
      const step = 256
      for (let x = -step; x <= size + step; x += step) {
        const y = yBase + layer.dy * flip
        ctx.moveTo(x, y)
        ctx.bezierCurveTo(x, y - 54 * scale * flip, x + 78, y - 54 * scale * flip, x + 78, y)
        ctx.bezierCurveTo(x + 78, y - 74 * scale * flip, x + 178, y - 74 * scale * flip, x + 178, y)
        ctx.bezierCurveTo(x + 178, y - 54 * scale * flip, x + 256, y - 54 * scale * flip, x + 256, y)
      }
      ctx.stroke()
      ctx.restore()
    })
  }

  if (motif === 'singaan') {
    const tile = 256
    for (let gx = 0; gx < size; gx += tile) {
      for (let gy = 0; gy < size; gy += tile) {
        const cx = gx + tile / 2
        const cy = gy + tile / 2
        ctx.globalAlpha = 0.5
        ctx.lineWidth = 5
        ctx.beginPath()
        ctx.arc(cx, cy + 20, 68, Math.PI, 0, false)
        ctx.stroke()

        ctx.globalAlpha = 0.34
        ctx.lineWidth = 3.2
        ctx.beginPath()
        ctx.arc(cx, cy + 20, 48, Math.PI, 0, false)
        ctx.stroke()

        ctx.globalAlpha = 0.56
        ctx.beginPath()
        ctx.moveTo(cx - 28, cy - 44)
        ctx.quadraticCurveTo(cx, cy - 82, cx + 28, cy - 44)
        ctx.stroke()

        ctx.globalAlpha = 0.42
        ctx.beginPath()
        ctx.moveTo(cx - 78, cy + 36)
        ctx.quadraticCurveTo(cx, cy + 12, cx + 78, cy + 36)
        ctx.stroke()

        // Titik isen-isen
        ctx.globalAlpha = 0.55
        ;[[-22, -6], [22, -6], [0, -76], [-48, 48], [48, 48]].forEach(([dx, dy]) => {
          ctx.beginPath()
          ctx.arc(cx + dx, cy + dy, 4, 0, Math.PI * 2)
          ctx.fill()
        })
      }
    }
  } else if (motif === 'kawung') {
    const tile = 160
    for (let gx = 0; gx <= size; gx += tile) {
      for (let gy = 0; gy <= size; gy += tile) {
        ctx.globalAlpha = 0.42
        ctx.lineWidth = 4
        ;[
          [0, -44, 24, 38],
          [0, 44, 24, 38],
          [-44, 0, 38, 24],
          [44, 0, 38, 24],
        ].forEach(([dx, dy, rx, ry]) => {
          ctx.beginPath()
          ctx.ellipse(gx + dx, gy + dy, rx, ry, 0, 0, Math.PI * 2)
          ctx.stroke()
        })
        ctx.globalAlpha = 0.58
        ctx.beginPath()
        ctx.arc(gx, gy, 5, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  } else if (motif === 'parang') {
    ctx.lineWidth = 18
    for (let i = -size; i < size * 2; i += 120) {
      ctx.globalAlpha = 0.34
      ctx.beginPath()
      ctx.moveTo(i, size)
      ctx.lineTo(i + size, 0)
      ctx.stroke()
      ctx.globalAlpha = 0.54
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.moveTo(i + 42, size)
      ctx.lineTo(i + 42 + size, 0)
      ctx.stroke()
      ctx.lineWidth = 18
    }
  } else if (motif === 'truntum') {
    const tile = 144
    for (let gx = tile / 2; gx < size; gx += tile) {
      for (let gy = tile / 2; gy < size; gy += tile) {
        ctx.save()
        ctx.translate(gx, gy)
        ctx.globalAlpha = 0.48
        ctx.beginPath()
        ctx.arc(0, 0, 5, 0, Math.PI * 2)
        ctx.fill()
        for (let a = 0; a < 5; a++) {
          ctx.save()
          ctx.rotate((a * Math.PI * 2) / 5)
          ctx.beginPath()
          ctx.ellipse(0, -18, 6, 13, 0, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
        }
        ctx.restore()
      }
    }
  } else if (motif === 'wadasan') {
    for (let gy = 140; gy < size + 120; gy += 210) {
      ctx.globalAlpha = 0.42
      ctx.lineWidth = 7
      ctx.beginPath()
      for (let gx = -40; gx <= size + 160; gx += 180) {
        ctx.moveTo(gx, gy)
        ctx.lineTo(gx + 44, gy - 54)
        ctx.lineTo(gx + 86, gy - 24)
        ctx.lineTo(gx + 138, gy - 76)
        ctx.lineTo(gx + 180, gy - 20)
      }
      ctx.stroke()
    }
  } else {
    // Default: Mega Mendung pesisiran Cirebon berlapis
    for (let row = 0; row < 5; row++) {
      const y = 135 + row * 205
      drawCloudRow(y, 1.0, 1)
    }
    // Titik isen-isen halus di antara awan
    ctx.globalAlpha = 0.25
    for (let gx = 48; gx < size; gx += 96) {
      for (let gy = 64; gy < size; gy += 205) {
        ctx.beginPath()
        ctx.arc(gx, gy, 3, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }

  ctx.restore()
  return canvas
}

function resolveImageUrl(foto) {
  if (!foto) return null
  if (/^(https?:\/\/|\/)/.test(foto)) return foto
  return `/storage/${foto}`
}

/**
 * Visualisasi kain batik 3D interaktif menggunakan Three.js (mrdoob/three.js).
 * Mendukung foto produk asli atau motif batik pesisiran prosedural,
 * animasi gelombang kain sutra organik, respons pointer/sentuh, pause otomatis di luar viewport,
 * dan fallback aman bila WebGL tidak tersedia atau prefers-reduced-motion aktif.
 */
export default function BatikFabric3D({
  imageUrl = null,
  motif = 'mega',
  c1 = '#4a3222',
  c2 = '#d7b892',
  aspect = 'atelier',
  className = '',
  interactiveHint = '',
}) {
  const hostRef = useRef(null)
  const [webglFailed, setWebglFailed] = useState(false)
  const resolvedSrc = resolveImageUrl(imageUrl)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return undefined

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      setWebglFailed(true)
      return undefined
    }

    setWebglFailed(false)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.06
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30)
    camera.position.set(0, 0, 5.25)

    // Pencahayaan studio galeri hangat & netral
    const ambient = new THREE.AmbientLight(0xffffff, 1.25)
    scene.add(ambient)

    const keyLight = new THREE.DirectionalLight(0xfff9f2, 1.55)
    keyLight.position.set(2.8, 3.4, 4.2)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0xeef2f7, 0.72)
    rimLight.position.set(-3.2, -1.6, 2.5)
    scene.add(rimLight)

    // Geometri kain sutra (48x36 segmen halus, rasio sesuai wadah)
    const planeW = aspect === 'product' ? 3.55 : 4.6
    const planeH = aspect === 'product' ? 4.2 : 3.25
    const geometry = new THREE.PlaneGeometry(planeW, planeH, 46, 36)
    const posAttr = geometry.attributes.position
    const baseCoords = new Float32Array(posAttr.array.length)
    baseCoords.set(posAttr.array)

    // Tekstur awal prosedural langsung tampil instan tanpa jeda
    const proceduralCanvas = createProceduralBatikCanvas(motif, c1, c2)
    const proceduralTex = new THREE.CanvasTexture(proceduralCanvas)
    proceduralTex.colorSpace = THREE.SRGBColorSpace
    proceduralTex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())

    let activeTexture = proceduralTex
    let loadedPhotoTex = null

    const material = new THREE.MeshStandardMaterial({
      map: activeTexture,
      roughness: 0.64,
      metalness: 0.05,
      side: THREE.DoubleSide,
    })

    const cloth = new THREE.Mesh(geometry, material)
    scene.add(cloth)

    // Jika produk punya foto asli, muat sebagai tekstur utama kain 3D dengan framing cover
    let disposed = false
    if (resolvedSrc) {
      const loader = new THREE.TextureLoader()
      loader.setCrossOrigin('anonymous')
      loader.load(
        resolvedSrc,
        (tex) => {
          if (disposed) {
            tex.dispose()
            return
          }
          tex.colorSpace = THREE.SRGBColorSpace
          tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())

          // Hitung crop cover agar foto tidak gepeng pada bidang 3D
          const img = tex.image
          if (img && img.width && img.height) {
            const imgAspect = img.width / img.height
            const planeAspect = planeW / planeH
            if (imgAspect > planeAspect) {
              const scaleX = planeAspect / imgAspect
              tex.repeat.set(scaleX, 1)
              tex.offset.set((1 - scaleX) / 2, 0)
            } else {
              const scaleY = imgAspect / planeAspect
              tex.repeat.set(1, scaleY)
              tex.offset.set(0, (1 - scaleY) / 2)
            }
          }

          loadedPhotoTex = tex
          material.map = tex
          material.needsUpdate = true
          if (reducedMotion) {
            renderer.render(scene, camera)
          }
        },
        undefined,
        () => {
          /* tetap gunakan tekstur batik prosedural bila foto gagal */
        }
      )
    }

    // Interaksi pointer / sentuh (tilt & riak kain lembut)
    const targetTilt = { x: 0, y: 0 }
    const currentTilt = { x: 0, y: 0 }
    const ripple = { x: 0, y: 0, energy: 0 }

    const onPointerMove = (e) => {
      const rect = host.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1)
      targetTilt.y = nx * 0.24
      targetTilt.x = -ny * 0.16
      ripple.x = nx * (planeW * 0.5)
      ripple.y = ny * (planeH * 0.5)
      ripple.energy = Math.min(1, ripple.energy + 0.14)
    }

    const onPointerLeave = () => {
      targetTilt.x = 0
      targetTilt.y = 0
    }

    const onPointerDown = (e) => {
      onPointerMove(e)
      ripple.energy = 1
    }

    host.addEventListener('pointermove', onPointerMove, { passive: true })
    host.addEventListener('pointerleave', onPointerLeave, { passive: true })
    host.addEventListener('pointerdown', onPointerDown, { passive: true })

    // Ukuran responsif via ResizeObserver
    const resize = () => {
      const w = Math.max(1, host.clientWidth)
      const h = Math.max(1, host.clientHeight)
      camera.aspect = w / h
      // Sesuaikan jarak kamera agar bidang kain mengisi panggung secara proporsional
      const vFovRad = (camera.fov * Math.PI) / 180
      const distForH = (planeH * 0.62) / Math.tan(vFovRad / 2)
      const distForW = (planeW * 0.62) / (Math.tan(vFovRad / 2) * camera.aspect)
      camera.position.z = Math.max(distForH, distForW, 4.4)
      camera.updateProjectionMatrix()
      renderer.setSize(w, h, false)
    }

    resize()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null
    ro?.observe(host)

    const deformCloth = (elapsed) => {
      const arr = posAttr.array
      for (let i = 0; i < arr.length; i += 3) {
        const bx = baseCoords[i]
        const by = baseCoords[i + 1]

        // Gelombang sutra berlapis yang natural seperti kain ditiup angin lembut
        const wave1 = Math.sin(bx * 1.15 + elapsed * 1.05) * 0.13
        const wave2 = Math.cos(by * 1.35 + elapsed * 0.85) * 0.085
        const wave3 = Math.sin((bx + by) * 0.9 - elapsed * 1.3) * 0.055

        // Riak lokal dari kursor/sentuhan
        let touchBump = 0
        if (ripple.energy > 0.005) {
          const dx = bx - ripple.x
          const dy = by - ripple.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          touchBump = Math.sin(dist * 4.2 - elapsed * 5.2) * Math.exp(-dist * 1.15) * 0.14 * ripple.energy
        }

        arr[i + 2] = wave1 + wave2 + wave3 + touchBump
      }
      posAttr.needsUpdate = true
      geometry.computeVertexNormals()
    }

    // Jika reduced-motion aktif: render 1 frame lipatan kain 3D statis nan elegan
    if (reducedMotion) {
      deformCloth(0.8)
      cloth.rotation.set(0.03, -0.06, 0)
      renderer.render(scene, camera)
    }

    let rafId = 0
    let inViewport = true
    let pageVisible = document.visibilityState !== 'hidden'
    let startTime = performance.now()

    const renderFrame = (now) => {
      rafId = 0
      if (disposed || reducedMotion || !inViewport || !pageVisible) return

      const elapsed = (now - startTime) * 0.001
      ripple.energy *= 0.94

      currentTilt.x += (targetTilt.x - currentTilt.x) * 0.075
      currentTilt.y += (targetTilt.y - currentTilt.y) * 0.075

      deformCloth(elapsed)

      cloth.rotation.x = currentTilt.x + Math.sin(elapsed * 0.45) * 0.025
      cloth.rotation.y = currentTilt.y + Math.cos(elapsed * 0.35) * 0.045

      renderer.render(scene, camera)
      rafId = window.requestAnimationFrame(renderFrame)
    }

    const ensureRunning = () => {
      if (!disposed && !reducedMotion && inViewport && pageVisible && !rafId) {
        rafId = window.requestAnimationFrame(renderFrame)
      }
    }

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inViewport = entries[0]?.isIntersecting ?? true
              if (inViewport) ensureRunning()
            },
            { threshold: 0.05 }
          )
        : null
    io?.observe(host)

    const onVisibility = () => {
      pageVisible = document.visibilityState !== 'hidden'
      if (pageVisible) {
        startTime = performance.now()
        ensureRunning()
      }
    }
    document.addEventListener('visibilitychange', onVisibility)

    if (!reducedMotion) {
      ensureRunning()
    }

    return () => {
      disposed = true
      if (rafId) window.cancelAnimationFrame(rafId)
      document.removeEventListener('visibilitychange', onVisibility)
      host.removeEventListener('pointermove', onPointerMove)
      host.removeEventListener('pointerleave', onPointerLeave)
      host.removeEventListener('pointerdown', onPointerDown)
      ro?.disconnect()
      io?.disconnect()
      geometry.dispose()
      material.dispose()
      proceduralTex.dispose()
      loadedPhotoTex?.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement)
      }
    }
  }, [resolvedSrc, motif, c1, c2, aspect])

  if (webglFailed) {
    return (
      <div className={`fabric3d-fallback ${className}`.trim()}>
        {resolvedSrc ? (
          <img src={resolvedSrc} alt="Pratinjau kain Batik Daffa" />
        ) : (
          <div
            className="fabric3d-fallback-swatch"
            style={{ background: `linear-gradient(135deg, ${c1} 0%, ${c2} 100%)` }}
          />
        )}
      </div>
    )
  }

  return (
    <div className={`fabric3d-stage ${className}`.trim()}>
      <div ref={hostRef} className="fabric3d-canvas-host" aria-hidden="true" />
      {interactiveHint && (
        <span className="fabric3d-hint" aria-hidden="true">
          {interactiveHint}
        </span>
      )}
    </div>
  )
}
