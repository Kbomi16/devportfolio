/** pin된 요소는 자기 위치가 pin 길이만큼 밀려 측정된다. pin-spacer가 있으면 그걸 기준으로 삼는다 */
export const spacerOrSelf = (element: HTMLElement): HTMLElement => {
  const parent = element.parentElement
  return parent?.classList.contains('pin-spacer') ? parent : element
}
