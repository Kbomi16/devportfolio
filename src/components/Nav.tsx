import Label from './common/Label'
import Pill from './common/Pill'
import { MAILTO } from '../content/contact'
import { useActiveSection } from '../lib/activeSection'
import { cn } from '../lib/cn'
import { scrollToId, scrollToTop } from '../lib/useLenis'

const LINKS: { label: string; id: string; line: string }[] = [
  { label: '소개', id: 'intro', line: 'w-[52px]' },
  { label: '프로젝트', id: 'work', line: 'w-[46px]' },
  { label: '경력', id: 'roster', line: 'w-[40px]' },
  { label: 'AI WORKFLOW', id: 'pilot', line: 'w-[32px]' },
  { label: 'skills', id: 'skills', line: 'w-[24px]' },
  { label: 'blog', id: 'journal', line: 'w-[18px]' },
  { label: 'contact', id: 'contact', line: 'w-[12px]' },
]

const handleMarkClick = () => scrollToTop()

const handleLinkClick = (id: string) => scrollToId(id)

type NavLineProps = (typeof LINKS)[number] & {
  current: boolean
}

function NavLine({ label, id, line, current }: NavLineProps) {
  const handleClick = () => handleLinkClick(id)

  return (
    <li>
      <button
        type="button"
        aria-label={label}
        aria-current={current ? 'true' : undefined}
        className="group flex items-center gap-3 py-[5px]"
        onClick={handleClick}
      >
        <span
          className={cn(
            'block h-1 bg-current opacity-35 transition-[width,opacity] duration-300 ease-linear motion-reduce:transition-none',
            'group-hover:w-[52px] group-hover:opacity-100 group-focus-visible:w-[52px] group-focus-visible:opacity-100',
            current ? 'w-[52px] opacity-100' : line,
          )}
        />
        <Label
          className={cn(
            'translate-x-1 opacity-0 transition-[opacity,translate] duration-300 ease-linear group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 motion-reduce:transition-none',
            current && 'translate-x-0 opacity-100',
          )}
        >
          {label}
        </Label>
      </button>
    </li>
  )
}

/** difference 블렌드 고정 내비 — 지면 반전(검↔흰)에 자동 대응 */
export default function Nav() {
  const active = useActiveSection()

  return (
    <>
      <nav
        aria-label="사이트"
        className="fixed inset-x-0 top-0 z-20 flex h-[var(--nav-h)] items-center justify-between px-[var(--pad)] text-white mix-blend-difference"
      >
        <button
          type="button"
          className="font-display text-[15px] font-extrabold tracking-[-0.02em]"
          onClick={handleMarkClick}
        >
          KIM BOMI
        </button>
        <Pill className="border-white/40 hover:border-white" href={MAILTO}>
          contact me
        </Pill>
      </nav>

      <nav
        aria-label="섹션"
        className="fixed top-1/2 left-[var(--pad)] z-20 -translate-y-1/2 text-white mix-blend-difference max-[1359px]:hidden"
      >
        <ul>
          {LINKS.map((link) => (
            <NavLine key={link.id} {...link} current={link.id === active} />
          ))}
        </ul>
      </nav>
    </>
  )
}
