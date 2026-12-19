import { useRef } from 'react'
import { motion as Motion, useInView } from 'framer-motion'
import {
  FiArrowDown, FiBarChart2, FiBookmark, FiCheck, FiClock,
  FiCode, FiDatabase, FiLayers, FiMonitor, FiWifi,
} from 'react-icons/fi'
import landingStyles from '../pages/LandingPage.module.css'
import useLandingScroll from '../utils/useLandingScroll'
import styles from './LandingFeatures.module.css'

const SUBJECTS = [
  { label: 'Operating Systems', icon: FiMonitor },
  { label: 'Databases', icon: FiDatabase },
  { label: 'Networks', icon: FiWifi },
  { label: 'OOP', icon: FiLayers },
]

const RESULTS = [
  { label: 'Test 1', height: '45%' },
  { label: 'Test 2', height: '58%' },
  { label: 'Test 3', height: '52%' },
  { label: 'Test 4', height: '76%' },
  { label: 'Test 5', height: '89%' },
]

export default function LandingFeatures() {
  const sectionScroll = useLandingScroll()
  const headingRef = useRef(null)
  const testPreviewRef = useRef(null)
  const chartPreviewRef = useRef(null)
  const headingInView = useInView(headingRef, { once: true, amount: 0.25 })
  const testInView = useInView(testPreviewRef, { once: true, amount: 0.25 })
  const chartInView = useInView(chartPreviewRef, { once: true, amount: 0.25 })

  return (
    <Motion.section {...sectionScroll} id="features" aria-labelledby="landing-features-title" className={styles.section}>
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <header className={styles.header}>
          <h2
            ref={headingRef}
            id="landing-features-title"
            className={landingStyles.sectionTitle}
            data-revealed={headingInView || undefined}
          >
            Inside PrepAI
          </h2>
          <a href="#core-subjects">Explore core subjects <FiArrowDown size={14} aria-hidden="true" /></a>
        </header>

        <div className={styles.grid}>
          <article aria-labelledby="landing-role-title" className={`${styles.card} ${styles.roleCard}`}>
            <div className={styles.stage}>
              <div className={styles.questionPreview}>
                <div className={styles.previewTop}>
                  <strong>Frontend Engineer</strong>
                  <span>React</span>
                </div>
                <p>Why does React need stable keys when rendering a list?</p>
              </div>
            </div>
            <div className={styles.copy}>
              <h3 id="landing-role-title">Practice for your role</h3>
              <p>Get questions matched to your target role and experience.</p>
            </div>
          </article>

          <article className={`${styles.card} ${styles.testCard}`}>
            <div className={styles.stage} aria-hidden="true">
              <div ref={testPreviewRef} className={styles.testPreview} data-revealed={testInView || undefined}>
                <div className={styles.previewTop}><strong>Practice test</strong><span><FiClock /> 12:48</span></div>
                <div className={styles.testProgress}><span /></div>
                <div className={styles.testFormats}><span><FiCheck /> Multiple choice</span><span>Written</span></div>
              </div>
            </div>
            <div className={styles.copy}>
              <h3>Take a timed test</h3>
              <p>Choose multiple-choice or written answers and practice against the clock.</p>
            </div>
          </article>

          <article className={`${styles.card} ${styles.subjectCard}`}>
            <div className={styles.stage} aria-hidden="true">
              <div className={styles.subjects}>
                {SUBJECTS.map(({ label, icon }) => {
                  const Icon = icon
                  return <div key={label}><Icon size={14} /><span>{label}</span></div>
                })}
              </div>
            </div>
            <div className={styles.copy}>
              <h3>Brush up on fundamentals</h3>
              <p>Review databases, networks, operating systems, and OOP.</p>
            </div>
          </article>

          <article className={`${styles.card} ${styles.pinCard}`}>
            <div className={styles.stage} aria-hidden="true">
              <div className={styles.pinList}>
                <div><FiBookmark size={15} /><span>React reconciliation</span></div>
                <div><FiBookmark size={15} /><span>Database indexing</span></div>
                <div><FiBookmark size={15} /><span>Process scheduling</span></div>
              </div>
            </div>
            <div className={styles.copy}>
              <h3>Keep the tricky questions</h3>
              <p>Pin questions to revisit before the interview.</p>
            </div>
          </article>

          <article className={`${styles.card} ${styles.explainCard}`}>
            <div className={styles.stage} aria-hidden="true">
              <div className={styles.codePreview}>
                <div className={styles.previewTop}><strong><FiCode /> Worked example</strong></div>
                <code><span>items.map</span>{'(item => ('}<br />{'  <Row '}<span>{'key={item.id}'}</span>{' />'}<br />{'))'}</code>
              </div>
            </div>
            <div className={styles.copy}>
              <h3>See why the answer works</h3>
              <p>Review the reasoning with worked examples and code.</p>
            </div>
          </article>

          <article className={`${styles.card} ${styles.resultCard}`}>
            <div className={styles.stage} aria-hidden="true">
              <div ref={chartPreviewRef} className={styles.chartPreview} data-revealed={chartInView || undefined}>
                <div className={styles.previewTop}><strong><FiBarChart2 /> Score history</strong><span>Example</span></div>
                <div className={styles.chart}>
                  {RESULTS.map(({ label, height }) => (
                    <div className={styles.chartColumn} key={label}>
                      <span className={styles.barTrack}><span className={styles.bar} style={{ height }} /></span>
                      <span>{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className={styles.copy}>
              <h3>Compare your results</h3>
              <p>Compare past scores and review your results in Test Arena.</p>
            </div>
          </article>
        </div>
      </div>
    </Motion.section>
  )
}
