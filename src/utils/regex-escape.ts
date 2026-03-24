export const regexEscape = (str: string | undefined): string => {
  if (typeof str !== 'undefined') {
    return str.replace(/([.*+?=^!:${}()|[\]\/\\])/g, '\\$1').toString()
  }
  return ''
}
