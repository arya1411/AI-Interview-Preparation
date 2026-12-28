import { useRef } from 'react'
import * as Accordion from '@radix-ui/react-accordion'
import { motion as Motion, useInView } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  LuArrowUpRight, LuCable, LuDatabase,
  LuLayers, LuMinus, LuPlus, LuScanLine, LuTimer, LuTrendingUp,
} from 'react-icons/lu'
import sessionPreview from '../assets/latestDashboard.png'
import { useUser } from '../context/useUser'
import useLandingScroll from '../utils/useLandingScroll'
import styles from './LandingStudy.module.css'

const SUBJECTS = [
  {
    id: 'operating-systems',
    title: 'Operating systems',
    topics: 'Processes, scheduling, and memory',
    question: 'Why is switching between threads often cheaper than switching between processes?',
    icon: LuScanLine,
  },
  {
    id: 'databases',
    title: 'Databases',
    topics: 'Indexes, transactions, and query plans',
    question: 'When can adding an index make a database workload slower?',
    icon: LuDatabase,
  },
  {
    id: 'networks',
    title: 'Computer networks',
    topics: 'DNS, TCP, and HTTP',
    question: 'What happens between typing a URL and receiving the first byte of the response?',
    icon: LuCable,
  },
  {
    id: 'object-oriented-programming',
    title: 'Object-oriented programming',
    topics: 'Encapsulation, composition, and polymorphism',
    question: 'When would you choose composition over inheritance?',
    icon: LuLayers,
  },
]

const TEST_DETAILS = [
  { title: 'Practice under pressure', detail: 'Take timed multiple-choice or written tests.', icon: LuTimer },
  { title: 'Review your answers', detail: 'Read the feedback question by question.', icon: LuScanLine },
  { title: 'Measure progress', detail: 'Compare your scores when you retake a test.', icon: LuTrendingUp },
]

export default function LandingStudy() {
  const { user, loading } = useUser()
  const subjectScroll = useLandingScroll()
  const resultsScroll = useLandingScroll()
  const startScroll = useLandingScroll()
  const workspaceRef = useRef(null)
  const workspaceInView = useInView(workspaceRef, { once: true, amount: 0.15 })

  return (
    <div className={styles.study}>
      <Motion.section {...subjectScroll} id="core-subjects" aria-labelledby="subjects-title" className={styles.curriculum}>
        <div className={`${styles.frame} ${styles.subjectLayout}`}>
          <header className={styles.subjectHeading}>
            <h2 id="subjects-title" className={styles.display}>Build on the fundamentals.</h2>
            <p className={styles.intro}>
              Explore the four core subjects and see the kinds of questions you’ll practice in PrepAI.
            </p>
          </header>
          <Accordion.Root
            className={styles.subjectList}
            type="single"
            collapsible
            defaultValue={SUBJECTS[0].id}
            aria-label="Core subjects"
          >
            {SUBJECTS.map(({ id, title, topics, question, icon }) => {
              const Icon = icon
              return (
                <Accordion.Item key={id} id={id} value={id} data-subject={id} className={styles.subject}>
                  <Accordion.Header>
                    <Accordion.Trigger className={styles.subjectTrigger}>
                      <span className={styles.subjectIcon}><Icon size={18} aria-hidden="true" /></span>
                      <span>{title}</span>
                      <span aria-hidden="true" className={styles.subjectToggle}>
                        <LuPlus size={17} /><LuMinus size={17} />
                      </span>
                    </Accordion.Trigger>
                  </Accordion.Header>
                  <Accordion.Content className={styles.subjectContent}>
                    <div className={styles.subjectPrompt}>
                      <p>{topics}</p>
                      <blockquote>{question}</blockquote>
                    </div>
                  </Accordion.Content>
                </Accordion.Item>
              )
            })}
          </Accordion.Root>
        </div>
      </Motion.section>

      <Motion.section {...resultsScroll} id="results" aria-labelledby="results-title" className={styles.results}>
        <div className={styles.frame}>
          <header className={styles.resultsHeader}>
            <h2 id="results-title" className={styles.display}>Know what to work on next.</h2>
            <p className={styles.intro}>Use Test Arena to review your practice tests and see which answers need more work.</p>
          </header>

          <figure ref={workspaceRef} className={styles.workspace} data-revealed={workspaceInView || undefined}>
            <figcaption><span aria-hidden="true" /> Test Arena preview</figcaption>
            <img
              src={sessionPreview}
              alt="Test Arena showing test statistics and role-specific practice sessions"
              width={1920}
              height={1080}
              loading="lazy"
              decoding="async"
            />
          </figure>

          <ul className={styles.testDetails}>
            {TEST_DETAILS.map(({ title, detail, icon }) => {
              const Icon = icon
              return (
                <li key={title}>
                  <Icon size={19} aria-hidden="true" />
                  <div><strong>{title}</strong><p>{detail}</p></div>
                </li>
              )
            })}
          </ul>
        </div>
      </Motion.section>

      <Motion.section {...startScroll} aria-labelledby="start-title" className={styles.start}>
        <div className={styles.frame}>
          <div className={styles.startLayout}>
            <h2 id="start-title" className={styles.display}>{user ? 'Continue practicing.' : 'Start your first session.'}</h2>
            <div className={styles.startActions}>
              {!loading && (
                <Link to={user ? '/dashboard' : '/signup'} className={styles.startPrimary}>
                  {user ? 'Open Dashboard' : 'Create account'} <LuArrowUpRight size={18} aria-hidden="true" />
                </Link>
              )}
              {!loading && !user && <Link to="/login" className={styles.startSecondary}>Sign in</Link>}
            </div>
          </div>
        </div>
      </Motion.section>
    </div>
  )
}
