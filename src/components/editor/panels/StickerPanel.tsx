import { useEditorStore } from '@/store/editorStore'
import { StickerLibrary } from '@/components/materials/StickerLibrary'

export function StickerPanel() {
  const theme = useEditorStore(state => state.album?.theme)
  const add = useEditorStore(state => state.addStickerElement)
  return <StickerLibrary theme={theme} inline onPick={(id, motion) => {
    if (id) add(id, { autoPlace: true, motion })
  }} />
}
