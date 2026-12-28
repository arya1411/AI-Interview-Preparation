import { motion as Motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { FiArrowRight, FiArrowUp } from 'react-icons/fi'
import SplitText from '../Reactbits/SplitText'
import HoloMosaic from '../Reactbits/HoloMosaic'
import LandingStudy from '../components/LandingStudy'
import LandingFeatures from '../components/LandingFeatures'
import { useUser } from '../context/useUser'
import useLandingScroll from '../utils/useLandingScroll'
import styles from './LandingPage.module.css'

const LandingPage = () => {
  const { user, loading } = useUser()
  const entryPath = user ? '/dashboard' : '/signup'
  const heroScroll = useLandingScroll(['start start', 'end start'])
  const footerScroll = useLandingScroll(['start end', 'end end'])

  return (
    <main className={`${styles.landing} min-h-screen bg-neutral-950 text-white selection:bg-white selection:text-black`}>

      {/* ══════════════════════════════════════════
          HERO
      ══════════════════════════════════════════ */}
      <Motion.section {...heroScroll} className="relative w-full overflow-hidden text-white">

        {/* NAV */}
        <nav className="relative z-20 border-b border-white/10">
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-8 py-5 lg:px-12">
            <div className="flex items-center gap-3">
              <div className="h-2 w-2 bg-white" />
              {/* nav brand — +20% from text-sm → text-base */}
              <span className="text-base font-bold tracking-[0.3em] uppercase text-white">PrepAI</span>
            </div>

            <div className="hidden items-center gap-10 md:flex">
              {/* nav links — +20% from text-[10px] → text-xs */}
              <a href="#features" className="text-xs font-bold tracking-widest uppercase text-neutral-400 transition hover:text-white">Features</a>
              <a href="#results"  className="text-xs font-bold tracking-widest uppercase text-neutral-400 transition hover:text-white">Results</a>
              {!loading && !user && <Link to="/login" className="text-xs font-bold tracking-widest uppercase text-white">Sign In</Link>}
              {!loading && (
                <Link to={entryPath} className="rounded-full bg-white px-5 py-2 text-xs font-bold tracking-widest uppercase text-black transition hover:bg-neutral-200">
                  {user ? 'Dashboard' : 'Get Started'}
                </Link>
              )}
            </div>

            {!loading && (
              <Link to={entryPath} className="md:hidden rounded-full bg-white px-4 py-2 text-xs font-bold uppercase text-black">
                {user ? 'Dashboard' : 'Start'}
              </Link>
            )}
          </div>
        </nav>

        {/* HERO GRID */}
        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col border-x border-b border-white/10" style={{ minHeight: 'calc(100vh - 57px)' }}>

          {/* TOP ROW */}
          <div className="flex flex-1">

            {/* Headline cell */}
            <div className="flex w-full flex-col justify-center border-r border-white/10 px-8 py-16 lg:w-[48%] lg:px-12">
              {/* EXCLUDED from font bump — stays as-is */}
              <h1 className={`${styles.heroHeadline} font-extrabold leading-[1.04] tracking-tight`}
                  style={{ fontSize: 'clamp(3rem, 6vw, 5.5rem)' }}>
                <SplitText
                  text="The intelligence behind the interview."
                  className="font-extrabold leading-[1.04] tracking-tight"
                  delay={20}
                  duration={0.75}
                  ease="power3.out"
                  splitType="chars"
                  from={{ opacity: 0, y: 50 }}
                  to={{ opacity: 1, y: 0 }}
                  threshold={0}
                  rootMargin="0px"
                  textAlign="left"
                  tag="span"
                />
              </h1>

              <div className="mt-10 flex flex-wrap items-center gap-4">
                {/* buttons — +20% from text-[11px] → text-sm */}
                {!loading && (
                  <Link to={entryPath} className="rounded-full bg-white px-7 py-3 text-sm font-bold uppercase tracking-widest text-black transition hover:bg-neutral-200">
                    {user ? 'Open Dashboard' : 'Get Started'}
                  </Link>
                )}
                <a
                  href="#features"
                  className="group flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-neutral-400 transition hover:text-white"
                >
                  Learn More
                  <FiArrowRight size={13} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Animation cell */}
            <div className="relative hidden flex-1 overflow-hidden lg:block">
              <div className={styles.heroMosaic}>
                <HoloMosaic
                  color="#0b0b0c"
                  metalColor="#e8ebf1"
                  spectrum="full"
                  tileSize={1}
                  gap={0.08}
                  scatter={0.3}
                  tilt={0.35}
                  saturation={0.1}
                  intensity={1.25}
                  ripple={0.6}
                  glitter={0.85}
                  sheen={0.8}
                  grain={0.08}
                  speed={0.5}
                  intro
                  mouseInteraction
                  flipOnClick
                  roundness={0.15}
                  bevel={0.35}
                  rotation={0}
                  swirl={1}
                  bands={1.3}
                  softness={0.5}
                  variation={0}
                  filter="none"
                  filterSize={1}
                  fade={0}
                  opacity={1}
                  mouseStrength={1}
                  mouseRadius={0.25}
                  lightMode={false}
                />
              </div>
            </div>
          </div>

          {/* BOTTOM ROW — single border-t, perfectly straight */}
          <div className="flex w-full border-t border-white/10">

            {/* Description — left */}
            <div className="w-full border-r border-white/10 px-8 py-8 lg:w-[48%] lg:px-12">
              {/* +20% from text-base → text-lg */}
              <p className="max-w-sm text-lg font-medium leading-relaxed text-neutral-300">
                PrepAI helps you lock structure, questions, and flow before the interview lands — so you ship confidence on day one.
              </p>
            </div>

            {/* Stats — right, centred */}
            <div className="hidden flex-1 items-center justify-center gap-14 px-10 py-8 lg:flex">
              {[
                { label: 'Questions',  value: '10K+' },
                { label: 'Avg. Setup', value: '2 min' },
                { label: 'Roles',      value: '50+'   },
              ].map((s) => (
                <div key={s.label} className="text-center">
                  {/* +20% from text-xs → text-sm */}
                  <p className="text-sm font-bold uppercase tracking-widest text-neutral-400">{s.label}</p>
                  {/* +20% from text-3xl → text-4xl */}
                  <p className="mt-1 text-4xl font-extrabold tracking-tight text-white">{s.value}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </Motion.section>

      <LandingFeatures />

      <LandingStudy />

      <Motion.footer {...footerScroll} id="footer" className="bg-neutral-950">
        <div className="mx-auto max-w-7xl px-5 pt-14 sm:px-8 lg:px-12 lg:pt-20">
          <div className="grid gap-10 sm:grid-cols-[minmax(0,1fr)_minmax(18rem,0.85fr)] sm:gap-8">
            <div>
              <p className="flex items-center gap-3 font-bold">
                <span className="size-2 bg-white" aria-hidden="true" />
                PrepAI
              </p>
              <p className="mt-4 max-w-[27ch] text-sm leading-relaxed text-neutral-400">
                Interview practice with role-specific questions, timed tests, and answer feedback.
              </p>
            </div>

            <nav aria-label="Footer" className="grid grid-cols-2 gap-6 text-sm">
              <div>
                <h2 className="font-semibold">Product</h2>
                <ul className={styles.footerLinks}>
                  <li><a href="#features">Features</a></li>
                  <li><a href="#core-subjects">Core subjects</a></li>
                  <li><a href="#results">Test Arena</a></li>
                </ul>
              </div>
              <div>
                <h2 className="font-semibold">Account</h2>
                <ul className={styles.footerLinks}>
                  {!loading && (user ? (
                    <li><Link to="/dashboard">Dashboard</Link></li>
                  ) : (
                    <>
                      <li><Link to="/signup">Create account</Link></li>
                      <li><Link to="/login">Sign in</Link></li>
                    </>
                  ))}
                  <li><Link to="/forgot-password">Reset password</Link></li>
                </ul>
              </div>
            </nav>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-white/10 py-5 text-sm text-neutral-400 lg:mt-16">
            <small className="text-sm">© 2026 PrepAI</small>
            <Link to="/terms" className="py-1 underline-offset-4 hover:text-white hover:underline focus-visible:text-white focus-visible:underline">
              Terms and Conditions
            </Link>
            <a href="#" className="inline-flex items-center gap-2 py-1 hover:text-white">
              Back to top <FiArrowUp size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className={styles.footerWordmark} aria-hidden="true"><span>PrepAI</span></div>
      </Motion.footer>
    </main>
  )
}

export default LandingPage
