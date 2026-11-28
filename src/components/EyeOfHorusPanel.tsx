import { useState } from 'react'
import { useMediaQuery } from './HomeAudio'
import RetroWindow from './RetroWindow'

function EyeOfHorusContent() {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [animationFailed, setAnimationFailed] = useState(false)

  return (
    <article className="intro-panel eye-panel">
      <div className="eye-panel__copy">
        <header className="intro-panel__header">
          <h2>the eye of horus.</h2>
        </header>
        <div className="intro-panel__content">
          <p>To me, this logo represents believing and trusting yourself as a visionary.</p>
          <p>It reflects how I approach creativity, photography, and software development, by trusting my perspective, and creating with intention every step of the way.</p>
        </div>
      </div>
      <div className="eye-panel__art">
        <img
          className="eye-panel__animation"
          src={reducedMotion || animationFailed ? '/rotating-eye-static.webp' : '/rotating-eye.webp'}
          alt=""
          onError={() => setAnimationFailed(true)}
        />
      </div>
    </article>
  )
}

export default function EyeOfHorusPanel() {
  return (
    <RetroWindow
      title="Eye of Horus"
      accessibleLabel="Eye of Horus information panel"
      singleContentMount
      className="retro-window--eye-horus"
    >
      <EyeOfHorusContent />
    </RetroWindow>
  )
}
