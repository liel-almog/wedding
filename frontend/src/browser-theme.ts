import './styles.css'

const palette = getComputedStyle(document.documentElement)
const background = palette.getPropertyValue('--color-background').trim()

const themeColor = document.querySelector<HTMLMetaElement>(
  'meta[name="theme-color"]',
)
if (themeColor) {
  themeColor.content = background
}
