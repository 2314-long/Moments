import type { AlbumTheme } from '@/types/album'
import type { ArtEffect } from './artStyles'

type Selection = { sample: string; effects: ArtEffect[]; stickers: string[] }
const flat = (...keys: string[]) => keys.map(key => 'fluent/' + key)
const lines = (...keys: string[]) => keys.map(key => 'lucide/' + key)

/** 推荐只影响顺序。保存的艺术字和贴纸独立于封面款式。 */
export const themeMaterials: Record<AlbumTheme, Selection> = {
  travel: {
    sample: '山海相逢', effects: ['postmark', 'ticket', 'travel', 'wave', 'film', 'label'],
    stickers: [
      ...flat('airplane', 'world-map', 'camera-with-flash', 'luggage', 'camping', 'compass', 'sunrise-over-mountains', 'beach-with-umbrella', 'high-speed-train'),
      'travel-ticket', 'travel-tag', 'stamp-postage', 'pin-map', 'nature-mountain', 'nature-wave',
      ...lines('map-pin', 'footprints', 'route'),
    ],
  },
  graduation: {
    sample: '毕业快乐', effects: ['letterpress', 'ribbon', 'deco', 'notebook', 'calligraphy', 'seal'],
    stickers: [
      ...flat('graduation-cap', 'scroll', 'school', 'books', 'trophy', 'bouquet', 'sports-medal', 'pencil', 'backpack', 'open-book', 'sunflower', 'confetti-ball'),
      ...lines('graduation-cap', 'award', 'school'), 'clip-paper', 'tape-washi-cool', 'symbol-star',
    ],
  },
  love: {
    sample: '写给你的信', effects: ['brush', 'handwritten', 'twinkle', 'ribbon', 'seal', 'tape'],
    stickers: [
      ...flat('love-letter', 'red-heart', 'rose', 'heart-with-arrow', 'ring', 'bouquet', 'two-hearts', 'chocolate-bar', 'cherry-blossom', 'heart-with-ribbon', 'teddy-bear', 'ribbon'),
      'symbol-heart-soft', 'stamp-postage-alt', 'nature-flower', ...lines('mail-open', 'heart', 'flower-2'),
    ],
  },
  birthday: {
    sample: '生日快乐', effects: ['pop', 'candy', 'capsule', 'shadow', 'neon', 'dots'],
    stickers: [
      ...flat('birthday-cake', 'wrapped-gift', 'party-popper', 'balloon', 'cupcake', 'confetti-ball', 'partying-face', 'candle', 'sparkles', 'shortcake', 'doughnut', 'ice-cream'),
      ...lines('cake', 'gift', 'party-popper'), 'symbol-star', 'symbol-sparkle', 'tape-stripe',
    ],
  },
  family: {
    sample: '一家人的时光', effects: ['stitch', 'serif', 'fold', 'letterpress', 'handwritten', 'marker'],
    stickers: [
      ...flat('house-with-garden', 'people-hugging', 'baby', 'teddy-bear', 'dog-face', 'cat-face', 'sun-with-face', 'rainbow', 'baby-bottle', 'potted-plant', 'cooking', 'hugging-face'),
      'nature-sun', 'symbol-heart', 'tape-washi-warm', ...lines('house', 'baby', 'paw-print'),
    ],
  },
  friends: {
    sample: '一起长大', effects: ['pop', 'marker', 'echo', 'tape', 'glaze', 'film'],
    stickers: [
      ...flat('camera-with-flash', 'high-voltage', 'victory-hand', 'handshake', 'face-with-tears-of-joy', 'party-popper', 'sparkles', 'rainbow', 'pizza', 'musical-notes', 'microphone', 'basketball'),
      'line-arrow-curve', 'travel-film', 'tape-stripe', ...lines('users', 'rainbow', 'camera'),
    ],
  },
  daily: {
    sample: '寻常小事', effects: ['notebook', 'marker', 'tape', 'fold', 'dots', 'handwritten'],
    stickers: [
      ...flat('hot-beverage', 'sunflower', 'notebook', 'potted-plant', 'cat-face', 'croissant', 'bicycle', 'strawberry', 'umbrella-with-rain-drops', 'artist-palette', 'headphone', 'crescent-moon'),
      'clip-binder', 'tape-washi-moss', 'nature-fern', ...lines('coffee', 'notebook', 'pencil'),
    ],
  },
  minimal: {
    sample: '此时此刻', effects: ['serif', 'magazine', 'outline', 'glaze', 'travel', 'wave'],
    stickers: [
      ...lines('sun', 'moon', 'cloud', 'mountain', 'waves-horizontal', 'wind', 'flower-2', 'leaf', 'feather', 'bird', 'snowflake', 'heart', 'sparkles', 'camera', 'sunrise'),
      'line-divider', 'line-underline', 'line-arrow-straight',
    ],
  },
  vintage: {
    sample: '往日时光', effects: ['film', 'deco', 'cinema', 'double', 'postmark', 'ticket'],
    stickers: [
      ...flat('camera', 'film-frames', 'movie-camera', 'radio', 'hourglass-not-done', 'old-key', 'scroll', 'mantelpiece-clock', 'fountain-pen'),
      'travel-film', 'travel-compass', 'stamp-postage', 'stamp-postage-alt', 'nature-leaf', 'tape-masking',
      ...lines('cassette-tape', 'clock', 'film'),
    ],
  },
}
