import Logo from './Logo'

const members = [
  { initials: 'M', className: 'bg-amber-300 text-amber-950' },
  { initials: 'D', className: 'bg-sky-300 text-sky-950' },
  { initials: 'A', className: 'bg-rose-300 text-rose-950' },
]

function ChatPreview() {
  return (
    <div className="mt-7 rounded-3xl border border-white/15 bg-white/10 p-4 shadow-2xl shadow-brand-950/40 backdrop-blur-sm">
      <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
        <div className="flex -space-x-2">
          {members.map((member) => (
            <span
              key={member.initials}
              className={`grid h-7 w-7 place-items-center rounded-full text-[11px] font-bold ring-2 ring-brand-900 ${member.className}`}
            >
              {member.initials}
            </span>
          ))}
        </div>
        <div>
          <p className="text-xs font-semibold text-white">The Family</p>
          <p className="text-[10px] text-brand-200">4 members · online</p>
        </div>
      </div>

      <div className="mt-3 space-y-2.5 text-xs">
        <div className="max-w-[85%] rounded-2xl rounded-tl-md bg-white/90 px-3 py-2 text-slate-700">
          <p className="mb-0.5 text-[10px] font-semibold text-brand-700">Mum</p>
          Sunday lunch at ours? 🍲
        </div>
        <div className="ml-auto max-w-[80%] rounded-2xl rounded-tr-md bg-brand-500 px-3 py-2 text-white">
          We&apos;ll be there! What can we bring?
        </div>
        <div className="max-w-[85%] rounded-2xl rounded-tl-md bg-white/90 px-3 py-2 text-slate-700">
          <p className="mb-0.5 text-[10px] font-semibold text-brand-700">Dad</p>
          Just bring yourselves 😊
        </div>
      </div>
    </div>
  )
}

export default function AuthLayout({ title, subtitle, children, footer }) {
  const currentYear = new Date().getFullYear()

  return (
    <div className="min-h-screen bg-cream-50 lg:grid lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden bg-linear-to-br from-brand-800 via-brand-900 to-brand-950 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-between lg:overflow-y-auto lg:p-12">
        <div
          aria-hidden="true"
          className="absolute -left-24 top-1/4 h-96 w-96 rounded-full bg-brand-400/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -right-16 -top-16 h-80 w-80 rounded-full bg-amber-300/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-emerald-400/20 blur-3xl"
        />

        <div className="relative">
          <Logo variant="light" />
        </div>

        <div className="relative my-10 max-w-md">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-100 ring-1 ring-inset ring-white/15">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
            Your people, together
          </p>
          <h2 className="font-display text-4xl font-semibold leading-[1.1] text-white xl:text-5xl">
            The family group chat,{' '}
            <span className="text-brand-200">done right.</span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-brand-100/90">
            Share moments, plan get-togethers and stay close — all in one warm,
            private space built for the people who matter most.
          </p>
          <ChatPreview />
        </div>

        <p className="relative text-xs text-brand-200/70">
          © {currentYear} Family Chat. Made for the people you love.
        </p>
      </aside>

      <main className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8 lg:min-h-0 lg:py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 flex justify-center lg:hidden">
            <Logo />
          </div>

          <header className="mb-7">
            <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              {title}
            </h1>
            {subtitle ? (
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                {subtitle}
              </p>
            ) : null}
          </header>

          {children}

          {footer ? (
            <div className="mt-7 border-t border-slate-200/80 pt-6 text-center text-sm text-slate-500">
              {footer}
            </div>
          ) : null}
        </div>
      </main>
    </div>
  )
}
