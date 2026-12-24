import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { AnimationItem } from 'lottie-web'

const motionMedia = typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null
function subscribe(listener: () => void) {
  motionMedia?.addEventListener('change', listener)
  return () => motionMedia?.removeEventListener('change', listener)
}
export function useReducedMotion() {
  return useSyncExternalStore(subscribe, () => motionMedia?.matches ?? false, () => true)
}

async function loadEmoji(id: string, signal: AbortSignal) {
  const response = await fetch('/materials/' + id + '.json.gz', { signal })
  if (!response.ok || !response.body) throw new Error('Missing animation')
  // 部分静态服务器已经代为解压。
  if (response.headers.get('content-encoding') === 'gzip') return response.json()
  return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json()
}

function NotoPlayer({ id, frozen, poster }: { id: string; frozen: boolean; poster: boolean }) {
  const container = useRef<HTMLSpanElement>(null)
  const player = useRef<AnimationItem>()
  const [loaded, setLoaded] = useState(false)
  const stop = useRef(frozen)
  const restFrame = useRef(0)
  useEffect(() => {
    stop.current = frozen
    if (frozen) player.current?.goToAndStop(restFrame.current, true)
    else player.current?.play()
  }, [frozen])
  useEffect(() => {
    const node = container.current
    if (!node || poster || typeof DecompressionStream === 'undefined') return
    let launched = false
    const controller = new AbortController()
    // 不共享可变的 Lottie 数据，翻页时正反面和弹窗可能显示同一贴纸。
    const start = async () => {
      const [{ default: lottie }, data] = await Promise.all([
        import('lottie-web/build/player/lottie_light_canvas'), loadEmoji(id, controller.signal),
      ])
      if (controller.signal.aborted) return
      const animation = lottie.loadAnimation({
        container: node, renderer: 'canvas', autoplay: false, loop: true, animationData: data,
        rendererSettings: { dpr: Math.min(2, window.devicePixelRatio || 1), preserveAspectRatio: 'xMidYMid meet' },
      })
      player.current = animation
      animation.setSubframe(false)
      const rest = data.markers?.find((marker: {cm: string}) => marker.cm === 'rest')
      restFrame.current = rest?.tm ?? 0
      animation.goToAndStop(restFrame.current, true)
      if (!stop.current) animation.play()
      setLoaded(true)
    }
    const observer = new ResizeObserver(() => {
      if (!node.clientWidth || !node.clientHeight) return
      if (launched) player.current?.resize()
      else {
        launched = true
        void start().catch(() => { /* 离线缺失时保留字形 */ })
      }
    })
    observer.observe(node)
    return () => {
      controller.abort()
      observer.disconnect()
      player.current?.destroy()
      player.current = undefined
    }
  }, [id, poster])
  const glyph = String.fromCodePoint(...id.slice(5).split('_').map(n => parseInt(n, 16)))
  return <span className="noto-art" title="Animated emoji by Google Noto · CC BY 4.0">
    {!loaded && <span>{glyph}</span>}
    <span className="noto-canvas" ref={container} />
  </span>
}

export function AnimatedImage({ id, frozen = false, thumbnail = false }: {
  id: string; frozen?: boolean; thumbnail?: boolean
}) {
  const reduced = useReducedMotion()
  const host = useRef<HTMLSpanElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (!host.current || thumbnail) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(host.current)
    return () => observer.disconnect()
  }, [thumbnail])
  const still = reduced || frozen || thumbnail
  return <span ref={host} className="pack-image" aria-hidden="true">
    {(visible || thumbnail) && (id.startsWith('noto/')
      ? <NotoPlayer key={id} id={id} frozen={still} poster={thumbnail} />
      : <img className="pack-image" draggable={false} alt="" src={'/materials/' + id + (still ? '.still.svg' : '.svg')} />)}
  </span>
}
