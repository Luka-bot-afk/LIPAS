type CesiumModule = typeof import('cesium')

const base = `${import.meta.env.BASE_URL}cesium/`
const w = window as unknown as { CESIUM_BASE_URL?: string; Cesium?: CesiumModule }
w.CESIUM_BASE_URL = base

if (!w.Cesium) {
  const css = document.createElement('link')
  css.rel = 'stylesheet'
  css.href = `${base}Widgets/widgets.css`
  document.head.appendChild(css)
  await new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = `${base}Cesium.js`
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Cesium failed to load'))
    document.head.appendChild(script)
  })
}

/** Prebuilt CesiumJS bundle, loaded on demand. */
export const Cesium = w.Cesium!
