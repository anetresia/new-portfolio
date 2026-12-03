import available from 'virtual:portfolio-assets'

export function assetUrl(path) {
  return available.includes(path) ? import.meta.env.BASE_URL + path : undefined
}
