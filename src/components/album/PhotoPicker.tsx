import { useEffect, useRef, useState } from 'react'
import { Check, Upload, X } from 'lucide-react'
import { usePhotoUrl } from '@/hooks/usePhotoUrl'
import { uploadPhotos } from '@/services/uploadService'
import { ACCEPT_ATTR } from '@/storage/upload'
import { usePhotoStore } from '@/store/photoStore'

function Thumbnail({ id, order, toggle }: { id: string; order: number; toggle: () => void }) {
  const { url, asset } = usePhotoUrl(id)
  return <button type="button" aria-label={asset?.name ?? '照片'} aria-pressed={order >= 0} onClick={toggle}>
    {url && <img src={url} alt="" loading="lazy" />}
    {order >= 0 && <span>{order + 1}</span>}
  </button>
}

export function PhotoPicker({ initial, onPick, onCancel }: {
  initial: string[]
  onPick: (ids: string[]) => void
  onCancel: () => void
}) {
  const assets = usePhotoStore(s => s.assets)
  const [chosen, setChosen] = useState(initial)
  const [limit, setLimit] = useState(48)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const modal = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = modal.current!
    node.showModal()
    return () => node.close()
  }, [])
  async function importFiles(files: File[]) {
    if (!files.length) return
    setBusy(true)
    setMessage('')
    try {
      const result = await uploadPhotos(files)
      setChosen(ids => Array.from(new Set([...ids, ...result.assets.map(a => a.id)])))
      if (result.failed.length) setMessage(result.failed.length + ' 张照片无法导入')
    } catch { setMessage('导入失败，请检查文件和本机空间') }
    finally { setBusy(false) }
  }
  return (
    <dialog ref={modal} className="studio-modal picker" aria-label="选择照片" onCancel={onCancel}>
      <div className="modal-top">
        <h2>选择照片</h2>
        <button className="circle-action" aria-label="关闭" onClick={onCancel}><X /></button>
      </div>
      <div className="picker-list">
        <button type="button" className="picker-upload" onClick={() => input.current?.click()} disabled={busy}>
          <Upload size={18} />{busy ? '导入中…' : '本机导入'}
        </button>
        <input ref={input} type="file" className="hidden" multiple accept={ACCEPT_ATTR} onChange={e => {
          void importFiles(Array.from(e.target.files ?? []))
          e.target.value = ''
        }} />
        {assets.slice(0, limit).map(a => <Thumbnail key={a.id} id={a.id} order={chosen.indexOf(a.id)}
          toggle={() => setChosen(ids => ids.includes(a.id) ? ids.filter(id => id !== a.id) : [...ids, a.id])} />)}
        {limit < assets.length && <button type="button" onClick={() => setLimit(n => n + 48)}>更多照片</button>}
      </div>
      {message && <p role="alert">{message}</p>}
      <div className="modal-top">
        <button type="button" className="bar-item" disabled={!chosen.length} onClick={() => setChosen([])}>清空选择</button>
        <button type="button" disabled={busy} className="studio-button small" onClick={() => onPick(chosen)}>
          <Check size={16} />确定{chosen.length ? ' · ' + chosen.length + ' 张' : ''}
        </button>
      </div>
    </dialog>
  )
}
