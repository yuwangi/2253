export const PHOTO_FILTERS = [
  { id: 'original', name: '原图', css: 'none' },
  { id: 'grayscale', name: '黑白', css: 'grayscale(100%)' },
  { id: 'sepia', name: '怀旧', css: 'sepia(80%)' },
  { id: 'vivid', name: '鲜艳', css: 'saturate(200%) contrast(110%)' },
  { id: 'cool', name: '冷色', css: 'hue-rotate(200deg) saturate(120%)' },
  { id: 'warm', name: '暖色', css: 'hue-rotate(-30deg) saturate(130%) brightness(105%)' },
  { id: 'fade', name: '褪色', css: 'opacity(0.7) saturate(50%) brightness(110%)' },
  { id: 'sharp', name: '锐化', css: 'contrast(130%) saturate(110%)' },
]

export const getFilterCss = (filterId) => {
  const filter = PHOTO_FILTERS.find(f => f.id === filterId)
  return filter ? filter.css : 'none'
}
