import { useSyncExternalStore } from 'react'
import HoloMosaic from '../../Reactbits/HoloMosaic'
import styles from './AuthMosaic.module.css'

const desktopQuery = '(min-width: 64rem)'

function subscribeToDesktop(onChange) {
  const query = window.matchMedia(desktopQuery)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function isDesktop() {
  return window.matchMedia(desktopQuery).matches
}

export default function AuthMosaic() {
  const showMosaic = useSyncExternalStore(subscribeToDesktop, isDesktop, () => false)

  return (
    <div aria-hidden="true" className={`${styles.panel} sticky top-0 hidden h-dvh w-1/2 shrink-0 self-start lg:block`}>
      <div className={styles.card}>
        {showMosaic && <HoloMosaic color="#0b0b0c" fade={0.12} />}
      </div>
    </div>
  )
}
