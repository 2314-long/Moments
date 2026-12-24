import { ArtStudio } from '@/components/materials/ArtStudio'
import { StickerLibrary } from '@/components/materials/StickerLibrary'
import type { StickerMotion } from '@/lib/stickerMotion'
import { resizeArt, type ArtChoice } from '@/lib/artStyles'
import { PhotoPicker } from '@/components/album/PhotoPicker'
import { Daylight, useBookOpening } from '@/components/transition/BookOpeningTransition'
import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check, Images, ImagePlus, PencilLine, Plus, Share2, Sparkles, Sticker, Type, X } from 'lucide-react'
import { useLibraryStore } from '@/store/libraryStore'
import { buildStickerElement, useEditorStore } from '@/store/editorStore'
import { Reader } from '@/components/reader/Reader'
import { PageThumb } from '@/components/editor/PageThumb'
import { Toast, useToast } from '@/components/ui/Toast'
import { PAPER_LIST } from '@/lib/designTokens'
import { persistAlbum } from '@/persistence'
import { usePhotoStore } from '@/store/photoStore'
import type { AlbumElement, PhotoElement, PhotoStyle, TextElement, ArtTextElement } from '@/types/album'
import { TEXT_PRESETS } from '@/lib/designTokens'
import { measuredTextHeight } from '@/lib/textLayout'

const PHOTO_STYLE_OPTIONS: Array<{ id: PhotoStyle; name: string }> = [
  { id: 'plain', name: '简约' },
  { id: 'polaroid', name: '拍立得' },
  { id: 'film', name: '胶片' },
  { id: 'instant', name: '相纸' },
  { id: 'vintage', name: '复古' },
  { id: 'torn', name: '撕纸' },
]

/**
 * 沉浸式预览。
 *
 * 桌面端是「书本 + 键盘/点击翻页」，移动端自动退回单页阅读；
 * 底部可以拉出一排缩略图快速跳转。
 *
 * 注意：Reader 用 initialIndex 初始化内部状态，因此这里用 key 控制它的
 * 生命周期 —— 只有从 URL 跳转（缩略图 / 外部链接）时才重新挂载，
 * 正常翻页由 Reader 自己维护状态，避免每次翻页都重挂载导致动画被打断。
 */
export function PreviewPage() {
  const { albumId = '', pageIndex } = useParams()
  const navigate = useNavigate()
  const { state } = useLocation()
  const [craft, setCraft] = useState(state?.craft === true)
  const { closeAlbum: closeBook, opening } = useBookOpening()
  const album = useLibraryStore((state) => state.albums.find((a) => a.id === albumId))
  const closeAlbum = useEditorStore((state) => state.closeAlbum)
  const { toast, show } = useToast()

  const initialIndex = pageIndex ? Math.max(0, Number(pageIndex) || 0) : 0
  const [thumbsOpen, setThumbsOpen] = useState(false)
  const [current, setCurrent] = useState(initialIndex)
  const [navigationRequest, setNavigationRequest] = useState<{ token: number; pageId: string; turn?: boolean }>()
  const [paperPickerOpen, setPaperPickerOpen] = useState(false)
  const [textEditor, setTextEditor] = useState<'text' | 'art' | null>(null)
  const [textDraft, setTextDraft] = useState('')
  const [sticker, setSticker] = useState<string | null>(null)
  const [editingTextId, setEditingTextId] = useState<string | null>(null)
  const [editingPhotoId, setEditingPhotoId] = useState<string | null>(null)
  const [photoStyleDraft, setPhotoStyleDraft] = useState<PhotoStyle>('plain')
  const [photoFitDraft, setPhotoFitDraft] = useState<'cover' | 'contain'>('cover')
  /** 当前翻开的左右两页 */
  const [spreadPageIds, setSpreadPageIds] = useState<[string | null, string | null]>([null, null])
  /** 用户点选的「新内容放哪一页」；没点过或已翻走时为 null，退回默认 */
  const [pickedPageId, setPickedPageId] = useState<string | null>(null)
  const [picking, setPicking] = useState(false)
  useEffect(() => {
    const cancel = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setPaperPickerOpen(false)
      setEditingPhotoId(null)
      setTextEditor(null)
      setThumbsOpen(false)
    }
    window.addEventListener('keydown', cancel)
    return () => window.removeEventListener('keydown', cancel)
  }, [])

  const handleSpreadChange = useCallback((ids: [string | null, string | null]) => {
    setSpreadPageIds((prev) => (prev[0] === ids[0] && prev[1] === ids[1] ? prev : ids))
  }, [])

  // 离开阅读模式时清理编辑器草稿，避免下次进编辑器带着旧状态
  useEffect(() => () => closeAlbum(), [closeAlbum])

  if (!album) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4">
        <p className="text-sm text-ink-300">找不到这本纪念册</p>
        <Link to="/" className="btn-primary">
          返回书架
        </Link>
      </div>
    )
  }

  const slug = album.share?.slug ?? album.id
  const currentPage = album.pages.find(p => p.id === (spreadPageIds[1] ?? spreadPageIds[0])) ?? album.pages[current] ?? album.pages[0]

  /**
   * 新内容（文字 / 艺术字 / 照片）落到哪一页。
   *
   * 之前固定用 currentPage，而 currentPage 取的是「跨页的右页，没有才用左页」，
   * 所以新加的东西永远出现在右边；想放到左页只能拖过去，而拖过中缝又会
   * 跑出纸面被裁掉。现在：点一下哪一页，新内容就加到哪一页（有淡色描边
   * 标出来），弹窗里也能直接切换左右。
   */
  const visibleIds = spreadPageIds.filter((id): id is string => Boolean(id))
  const targetPageId =
    pickedPageId && visibleIds.includes(pickedPageId)
      ? pickedPageId
      : spreadPageIds[1] ?? spreadPageIds[0] ?? currentPage?.id ?? null
  const targetPage = album.pages.find((page) => page.id === targetPageId) ?? currentPage
  const targetSide: 'left' | 'right' | null =
    spreadPageIds[0] && spreadPageIds[1]
      ? targetPage?.id === spreadPageIds[0]
        ? 'left'
        : 'right'
      : null

  /**
   * 阅读器就是制作器：每次操作先把当前翻开的书载入编辑状态，再立即落盘。
   * 不跳到传统画布页面，Reader 收到 library 的新数据后会原位重绘这张纸。
   */
  const withCurrentPage = async (change: (pageId: string) => void, page = targetPage) => {
    if (!page) return
    const editor = useEditorStore.getState()
    editor.loadAlbum(useLibraryStore.getState().albums.find(a => a.id === album.id) ?? album, page.id)
    change(page.id)
    const changed = useEditorStore.getState().album
    if (changed) await persistAlbum(changed)
  }

  const addPaper = (paper: (typeof PAPER_LIST)[number]) => {
    void (async () => {
      const existingIds = new Set(album.pages.map((page) => page.id))
      await withCurrentPage((pageId) => {
        useEditorStore.getState().addPage({
          afterPageId: pageId,
          title: `${paper.name}新页`,
          background: { color: paper.color, paper: paper.id, lineColor: paper.lineColor, vignette: 0.2 },
        })
        // 加纸是「接在当前这张纸后面」，与新内容放哪一页无关
      }, currentPage)
      // 从正面翻过去，新纸出现在右侧；末张纸背面则新纸直接展开在右侧。
      const newFront = useEditorStore.getState().album?.pages.find((page) =>
        !existingIds.has(page.id) && (album.pageLayout !== 'duplex' || page.sheetSide === 'front'),
      )
      if (newFront) {
        setNavigationRequest((request) => ({
          token: (request?.token ?? 0) + 1,
          pageId: newFront.id,
          turn: album.pageLayout === 'duplex' && currentPage?.sheetSide !== 'back',
        }))
      }
    })()
    setPaperPickerOpen(false)
  }

  const currentTextElements = (targetPage?.elements ?? []).filter(
    (element): element is TextElement | ArtTextElement => element.kind === 'text' || element.kind === 'art-text',
  )

  const openTextEditor = (kind: 'text' | 'art') => {
    setTextEditor(kind)
    setEditingTextId(null)
    setTextDraft(kind === 'text' ? TEXT_PRESETS.body.placeholder : '')
  }

  const editExistingText = (element: TextElement | ArtTextElement) => {
    setTextEditor(element.kind === 'art-text' ? 'art' : 'text')
    setEditingTextId(element.id)
    setTextDraft(element.data.text)
  }

  /** 按 id 在整本书里找文字：跨页时它可能在左页，而 currentPage 指的是右页 */
  const findTextElement = (elementId: string): TextElement | ArtTextElement | null => {
    for (const page of album.pages) {
      const found = page.elements.find((element) => element.id === elementId)
      if (found && (found.kind === 'text' || found.kind === 'art-text')) return found
    }
    return null
  }

  const editElementById = (elementId: string) => {
    const text = findTextElement(elementId)
    if (text) {
      editExistingText(text)
      return
    }
    for (const page of album.pages) {
      if (page.elements.some(el => el.id === elementId && el.kind === 'sticker')) {
        setSticker(elementId)
        return
      }
      const photo = page.elements.find((element): element is PhotoElement => element.id === elementId && element.kind === 'photo')
      if (!photo) continue
      setEditingPhotoId(photo.id)
      setPhotoStyleDraft(photo.data.style)
      setPhotoFitDraft(photo.data.fit)
      return
    }
  }

  const savePhoto = () => {
    if (!editingPhotoId) return
    const photoId = editingPhotoId
    void (async () => {
      await withCurrentPage(() => {
        useEditorStore.getState().updateElements(
          [photoId],
          (element) => element.kind === 'photo'
            ? { ...element, data: { ...element.data, style: photoStyleDraft, fit: photoFitDraft } }
            : element,
          '编辑照片',
        )
      })
      show('照片已更新')
      setEditingPhotoId(null)
    })()
  }

  const deleteElementById = (elementId: string) => {
    // 记下被删元素所在的页与图层位置，撤销时原样插回。
    // 不用编辑器的撤销栈：withCurrentPage 每次都会 loadAlbum 清空历史，
    // Toast 还在的 5 秒里如果又做了别的操作，「撤一步」撤掉的就不是这次删除了。
    let removed: { pageId: string; index: number; element: AlbumElement } | null = null
    for (const page of album.pages) {
      const index = page.elements.findIndex((element) => element.id === elementId)
      if (index !== -1) {
        removed = { pageId: page.id, index, element: page.elements[index] }
        break
      }
    }
    if (!removed) return
    const snapshot = removed

    void (async () => {
      await withCurrentPage(() => {
        useEditorStore.getState().removeElements([elementId])
      })
      show(snapshot.element.kind === 'photo' ? '已删除照片' : snapshot.element.kind === 'sticker' ? '已删除贴纸' : '已删除文字', {
        action: {
          label: '撤销',
          run: () => {
            const latest = useLibraryStore.getState().albums.find((item) => item.id === album.id)
            if (!latest) return
            const editor = useEditorStore.getState()
            editor.loadAlbum(latest, snapshot.pageId)
            editor.commit('恢复文字', (draft) => {
              const page = draft.pages.find((item) => item.id === snapshot.pageId)
              if (!page || page.elements.some((element) => element.id === elementId)) return
              page.elements.splice(Math.min(snapshot.index, page.elements.length), 0, snapshot.element)
            })
            const restored = useEditorStore.getState().album
            if (restored) void persistAlbum(restored)
          },
        },
      })
    })()
  }

  const deleteEditingText = () => {
    if (!editingTextId) return
    deleteElementById(editingTextId)
    setTextEditor(null)
    setEditingTextId(null)
  }

  const saveText = (content = textDraft, choice?: ArtChoice) => {
    const value = content.trim()
    if (!value) {
      show('先输入文字内容', { tone: 'error' })
      return
    }
    void (async () => {
      if (editingTextId) {
        await withCurrentPage(() => {
          useEditorStore.getState().updateElements(
            [editingTextId],
            (element) => {
              if (element.kind === 'text') {
                const next = { ...element, data: { ...element.data, text: value } }
                return { ...next, height: measuredTextHeight(next) }
              }
              if (element.kind === 'art-text' && choice) {
                const next = resizeArt(element, choice, value)
                return { ...next, height: Math.max(choice.templateId === 'seal' ? 180 : 104, measuredTextHeight(next)) }
              }
              return element
            },
            '编辑文字',
          )
        })
        show('文字已更新')
      } else {
        await withCurrentPage((pageId) => {
          const editor = useEditorStore.getState()
          if (choice) editor.addArtTextElement(choice.templateId, { pageId, text: value, choice, autoPlace: true })
          else editor.addTextElement('body', { pageId, text: value, autoPlace: true })
        })
        show('文字已添加')
      }
      setTextEditor(null)
      setEditingTextId(null)
    })()
  }

  const destination = targetSide && <div className="mat-side">
    {(['left','right'] as const).map(side =>
      <button key={side} aria-pressed={side === targetSide}
        onClick={() => setPickedPageId(spreadPageIds[side === 'left' ? 0 : 1])}>{side === 'left' ? '左页' : '右页'}</button>
    )}
  </div>
  const existingArt = editingTextId ? findTextElement(editingTextId) : undefined

  const currentSticker = sticker && sticker !== 'new'
    ? album.pages.flatMap(page => page.elements).find(e => e.id === sticker) : undefined
  const pickSticker = (id: string | null, motion: StickerMotion) => {
    const replaceId = sticker !== 'new' ? sticker : null
    const target = replaceId ? album.pages.find(page => page.elements.some(el => el.id === replaceId)) : targetPage
    if (!target) return
    void withCurrentPage(pageId => {
      const editor = useEditorStore.getState()
      if (!replaceId) {
        if (id) editor.addStickerElement(id, { pageId, autoPlace: true, motion })
        return
      }
      if (!id) {
        editor.updateElements([replaceId], el => el.kind === 'sticker'
          ? { ...el, data: { ...el.data, motion } } : el, '修改贴纸动效')
        return
      }
      const next = buildStickerElement(id, { motion })
      if (!next || next.kind !== 'sticker') return
      editor.updateElements([replaceId], el => {
        if (el.kind !== 'sticker') return el
        const scale = Math.min(Math.max(el.width, el.height) / Math.max(next.width, next.height),
          (album.pageSize.width - el.x) / next.width, (album.pageSize.height - el.y) / next.height)
        return { ...el, width: next.width * scale, height: next.height * scale, data: next.data }
      }, '替换贴纸')
    }, target).catch(() => show('贴纸保存失败', { tone: 'error' }))
    setSticker(null)
  }

  return (
    <div className={'studio reading-desk' + (craft ? ' is-making' : '')}>
      <Daylight quiet theme={album.theme} />
      <header className="studio-bar reader-bar">
        <button className="bar-item" disabled={opening} onClick={() => {
          closeBook(album, spreadPageIds)
          navigate('/')
        }}><ArrowLeft size={18} />合上书</button>
        <i className="bar-divider" />
        <h1>{album.title}</h1>
        <div className="bar-spacer" />
        <button className="bar-item" title="页面缩略图" aria-label="页面缩略图" onClick={() => setThumbsOpen(true)}>
          <Images size={18} /><span>目录</span>
        </button>
        <button className="bar-item" title="复制本机预览链接" aria-label="复制本机预览链接" onClick={async () => {
          try {
            await navigator.clipboard.writeText(window.location.origin + '/share/' + slug)
            show('预览链接已复制，仅在本机此浏览器可用')
          } catch { show('复制失败，请手动复制地址栏链接', { tone: 'error' }) }
        }}><Share2 size={17} /></button>
        <button disabled={opening} className="studio-button small" onClick={() => setCraft(v => !v)}>
          {craft ? <Check size={16} /> : <PencilLine size={16} />}{craft ? '完成' : '制作'}
        </button>
      </header>
      <Reader
        key={initialIndex}
        album={album}
        initialIndex={initialIndex}
        onIndexChange={setCurrent}
        navigationRequest={navigationRequest}
        paused={!!(sticker || picking || thumbsOpen || paperPickerOpen || textEditor || editingPhotoId)}
        onMoveTextElement={craft ? (elementId, x, y, pageId) => {
          void withCurrentPage(() => {
            // 同一页：只改位置；换了页：从原页摘下来，按新页的本地坐标放进去
            useEditorStore.getState().commit('移动元素', (draft) => {
              const from = draft.pages.find((page) => page.elements.some((element) => element.id === elementId))
              const to = draft.pages.find((page) => page.id === pageId)
              if (!from || !to) return
              const index = from.elements.findIndex((element) => element.id === elementId)
              const [element] = from.elements.splice(index, 1)
              element.x = x
              element.y = y
              if (from === to) from.elements.splice(index, 0, element)
              else to.elements.push(element)
            })
          })
          setPickedPageId(pageId)
        } : undefined}
        onResizePhotoElement={(elementId, width, height, pageId) => {
          void withCurrentPage(() => {
            useEditorStore.getState().commit('缩放元素', (draft) => {
              const page = draft.pages.find((item) => item.id === pageId)
              const photo = page?.elements.find((element) => element.id === elementId)
              if (!photo || (photo.kind !== 'photo' && photo.kind !== 'sticker')) return
              photo.width = width
              photo.height = height
            })
          })
        }}
        onPickPage={setPickedPageId}
        onSpreadChange={handleSpreadChange}
        onEditTextElement={editElementById}
        onDeleteElement={deleteElementById}
      />

      {craft && <div className="craft-tools">
        <button className="reader-diy-btn" onClick={() => setPaperPickerOpen(true)} title="在当前纸张后添加一张双面纸"><Plus className="h-3.5 w-3.5" />添加纸张</button>
        <button className="reader-diy-btn" onClick={() => setPicking(true)} title="从素材库或本机选取照片"><ImagePlus className="h-3.5 w-3.5" />照片</button>
        <button className="reader-diy-btn" onClick={() => openTextEditor('text')} title="输入并添加文字"><Type className="h-3.5 w-3.5" />文字</button>
        <button className="reader-diy-btn" onClick={() => openTextEditor('art')} title="选择样式并编辑艺术字"><Sparkles className="h-3.5 w-3.5" />艺术字</button>
        <button className="reader-diy-btn" onClick={() => setSticker('new')}><Sticker size={15} />贴纸</button>
        <Link className="reader-diy-btn" to={'/album/' + album.id + '/edit'} state={{ pageId: targetPageId }}>
          <PencilLine size={14} />精编
        </Link>
      </div>}
      {picking && <PhotoPicker initial={[]} onCancel={() => setPicking(false)} onPick={ids => {
        setPicking(false)
        if (!ids.length) return
        const assets = usePhotoStore.getState().byId
        void withCurrentPage(pageId => ids.forEach(id => {
          const asset = assets[id]
          if (asset) useEditorStore.getState().addPhotoElement(asset, { pageId, autoPlace: true })
        })).catch(() => show('保存照片失败', { tone: 'error' }))
      }} />}

      {sticker && <StickerLibrary theme={album.theme} onCancel={() => setSticker(null)} onPick={pickSticker}
        editing={currentSticker?.kind === 'sticker' ? currentSticker : undefined}
        destination={sticker === 'new' ? destination : null} />}
      {textEditor === 'art' && <ArtStudio theme={album.theme}
        initial={existingArt?.kind === 'art-text' ? existingArt : undefined}
        destination={!editingTextId && destination}
        onSave={saveText} onCancel={() => setTextEditor(null)} onDelete={deleteEditingText} />}

      {textEditor === 'text' && (
        <div className="studio-scrim craft-modal" role="dialog" aria-modal="true">
          <div className="studio-modal w-full max-w-lg">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h2 className="text-xl font-serif">{editingTextId ? '编辑文字' : '添加文字'}</h2>
                <p className="mt-1 text-xs text-ink-500">{editingTextId ? '修改后保存即可更新页面上的文字。' : '输入内容后即可放到当前页。'}</p>
              </div>
              <button className="tool-btn h-7 w-7" onClick={() => setTextEditor(null)} title="关闭"><X className="h-3.5 w-3.5" /></button>
            </div>

            {!editingTextId && targetSide && (
              <div className="mb-3 flex items-center gap-2 text-[11px] text-ink-500">
                <span>放到</span>
                <div className="flex rounded-lg bg-amber-950/5 p-0.5">
                  {(['left', 'right'] as const).map((side) => (
                    <button
                      key={side}
                      onClick={() => setPickedPageId(side === 'left' ? spreadPageIds[0] : spreadPageIds[1])}
                      className={`rounded-md px-2.5 py-1 transition-colors ${
                        targetSide === side ? 'bg-white text-ink-100 shadow-sm' : 'text-ink-400 hover:text-ink-200'
                      }`}
                    >
                      {side === 'left' ? '左页' : '右页'}
                    </button>
                  ))}
                </div>
                <span className="text-ink-600">也可以先在书上点一下那一页</span>
              </div>
            )}

            <textarea
              autoFocus
              value={textDraft}
              onChange={(event) => setTextDraft(event.target.value)}
              onKeyDown={(event) => {
                if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') saveText()
                if (event.key === 'Escape') setTextEditor(null)
              }}
              rows={4}
              placeholder="写下想放在这一页的内容…"
              className="studio-field resize-y leading-relaxed"
            />

            {currentTextElements.length > 0 && !editingTextId && (
              <div className="mt-4">
                <div className="mb-2 text-[10px] text-ink-500">也可以修改当前页已有文字</div>
                <div className="flex max-h-28 flex-wrap gap-1.5 overflow-y-auto">
                  {currentTextElements.map((element) => (
                    <button
                      key={element.id}
                      onClick={() => editExistingText(element)}
                      className="max-w-full truncate rounded-lg bg-amber-950/5 px-2.5 py-1.5 text-left text-[11px] text-ink-300 hover:bg-amber-950/10"
                    >
                      {element.kind === 'art-text' ? '艺术字 · ' : '文字 · '}{element.data.text}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-4 flex items-center gap-2">
              {editingTextId && (
                <button
                  className="mr-auto rounded-lg px-3 py-1.5 text-xs text-clay-300 transition-colors hover:bg-clay-500/15"
                  onClick={deleteEditingText}
                >
                  删除这段文字
                </button>
              )}
              <div className="ml-auto flex gap-2">
                <button className="btn-ghost" onClick={() => setTextEditor(null)}>取消</button>
                <button className="btn-primary" onClick={() => saveText()}>{editingTextId ? '保存修改' : '添加到页面'}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {editingPhotoId && (
        <div className="studio-scrim craft-modal" role="dialog" aria-modal="true">
          <div className="studio-modal w-full max-w-md">
            <div className="mb-4 flex items-start justify-between">
              <div><h2 className="text-xl font-serif">编辑照片</h2><p className="mt-1 text-xs text-ink-500">选择相框样式和照片在相框中的展示方式。</p></div>
              <button className="tool-btn h-7 w-7" onClick={() => setEditingPhotoId(null)} title="关闭"><X className="h-3.5 w-3.5" /></button>
            </div>
            <div className="mb-4">
              <div className="mb-2 text-xs text-ink-400">相框样式</div>
              <div className="grid grid-cols-3 gap-2">
                {PHOTO_STYLE_OPTIONS.map((option) => <button key={option.id} onClick={() => setPhotoStyleDraft(option.id)} className={`rounded-lg border px-2 py-2 text-xs transition ${photoStyleDraft === option.id ? 'border-clay-500 bg-clay-500/10 text-ink-100' : 'border-amber-950/15 bg-white/50 text-ink-400 hover:border-amber-950/40'}`}>{option.name}</button>)}
              </div>
            </div>
            <div className="mb-5">
              <div className="mb-2 text-xs text-ink-400">相框内照片</div>
              <div className="flex gap-2">
                {([['cover', '铺满裁切'], ['contain', '完整显示']] as const).map(([fit, label]) => <button key={fit} onClick={() => setPhotoFitDraft(fit)} className={`rounded-lg border px-3 py-2 text-xs transition ${photoFitDraft === fit ? 'border-clay-500 bg-clay-500/10 text-ink-100' : 'border-amber-950/15 bg-white/50 text-ink-400 hover:border-amber-950/40'}`}>{label}</button>)}
              </div>
            </div>
            <div className="flex justify-end gap-2"><button className="btn-ghost" onClick={() => setEditingPhotoId(null)}>取消</button><button className="btn-primary" onClick={savePhoto}>保存修改</button></div>
          </div>
        </div>
      )}

      {paperPickerOpen && (
        <div className="studio-scrim craft-modal" role="dialog" aria-modal="true">
          <div className="studio-modal w-full max-w-lg">
            <div className="mb-4 flex items-start justify-between"><div><h2 className="text-xl font-serif">选择纸张</h2><p className="mt-1 text-xs text-ink-500">新纸有正反两面，会接在当前纸张后。</p></div><button className="tool-btn h-7 w-7" aria-label="关闭" onClick={() => setPaperPickerOpen(false)}><X className="h-3.5 w-3.5" /></button></div>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">{PAPER_LIST.map((paper) => <button key={paper.id} className="overflow-hidden rounded-xl border border-amber-950/15 text-left transition hover:border-clay-500" onClick={() => addPaper(paper)}><span className="block h-16" style={{ backgroundColor: paper.color }} /><span className="block px-2 py-1.5 text-xs text-ink-300">{paper.name}</span></button>)}</div>
          </div>
        </div>
      )}

      {thumbsOpen && <div className="studio-scrim thumb-scrim" onClick={() => setThumbsOpen(false)}>
        <section className="studio-modal" role="dialog" aria-label="目录" onClick={event => event.stopPropagation()}>
          <div className="modal-top"><h2>目录</h2><button className="circle-action" aria-label="关闭" onClick={() => setThumbsOpen(false)}><X /></button></div>
          <div className="thumb-grid">
            {album.pages.map((page, index) => (
              <button key={page.id} aria-current={spreadPageIds.includes(page.id)} onClick={() => {
                setCurrent(index)
                setPickedPageId(page.id)
                setNavigationRequest(request => ({ token: (request?.token ?? 0) + 1, pageId: page.id }))
                setThumbsOpen(false)
              }}>
                <PageThumb page={page} width={80} height={100} pageSize={album.pageSize} />
                {index + 1}
              </button>
            ))}
          </div>
        </section>
      </div>}
      <Toast toast={toast} />
    </div>
  )
}
