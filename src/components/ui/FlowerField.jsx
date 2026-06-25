import { FloatingFlower } from './FloatingFlower'

/** Primary floating flower spots — used by FlowerField background layer */
export const flowerSpots = [
  // top edge
  { top: '4%', left: '3%', size: 28, delay: '0s', dur: '7s' },
  { top: '6%', left: '18%', size: 20, delay: '1.2s', dur: '9s' },
  { top: '3%', left: '42%', size: 24, delay: '2.4s', dur: '8s' },
  { top: '5%', right: '38%', size: 22, delay: '0.8s', dur: '10s' },
  { top: '7%', right: '18%', size: 30, delay: '1.6s', dur: '7.5s' },
  { top: '4%', right: '4%', size: 34, delay: '2s', dur: '11s' },
  // upper-mid left & right
  { top: '18%', left: '1%', size: 32, delay: '0.5s', dur: '9s' },
  { top: '22%', left: '8%', size: 18, delay: '2.8s', dur: '6.5s' },
  { top: '20%', right: '2%', size: 26, delay: '1.4s', dur: '8.5s' },
  { top: '25%', right: '12%', size: 20, delay: '3s', dur: '10s' },
  // mid viewport
  { top: '38%', left: '4%', size: 24, delay: '1s', dur: '8s' },
  { top: '42%', left: '14%', size: 16, delay: '2.2s', dur: '7s' },
  { top: '40%', right: '6%', size: 28, delay: '0.3s', dur: '9.5s' },
  { top: '45%', right: '20%', size: 22, delay: '1.8s', dur: '11s' },
  { top: '50%', left: '2%', size: 30, delay: '2.6s', dur: '8s' },
  { top: '52%', right: '3%', size: 18, delay: '0.7s', dur: '6s' },
  // lower-mid
  { top: '62%', left: '6%', size: 26, delay: '1.3s', dur: '10s' },
  { top: '65%', left: '20%', size: 20, delay: '2.5s', dur: '7.5s' },
  { top: '60%', right: '8%', size: 32, delay: '0.9s', dur: '9s' },
  { top: '68%', right: '22%', size: 24, delay: '2.1s', dur: '8.5s' },
  // bottom edge
  { top: '78%', left: '2%', size: 22, delay: '1.7s', dur: '11s' },
  { top: '82%', left: '12%', size: 28, delay: '0.4s', dur: '7s' },
  { top: '80%', left: '35%', size: 18, delay: '2.9s', dur: '9s' },
  { top: '85%', right: '30%', size: 24, delay: '1.1s', dur: '8s' },
  { top: '78%', right: '10%', size: 30, delay: '2.3s', dur: '10s' },
  { top: '88%', right: '3%', size: 20, delay: '0.6s', dur: '6.5s' },
  { top: '92%', left: '45%', size: 16, delay: '1.9s', dur: '7.5s' },
]

/** Smaller accent layer for depth */
export const flowerSpotsAccent = [
  { top: '12%', left: '28%', size: 14, delay: '0.2s', dur: '5.5s', opacity: 0.7 },
  { top: '30%', right: '28%', size: 12, delay: '1.5s', dur: '6s', opacity: 0.65 },
  { top: '55%', left: '28%', size: 13, delay: '2.7s', dur: '5s', opacity: 0.7 },
  { top: '72%', right: '35%', size: 15, delay: '0.9s', dur: '6.5s', opacity: 0.65 },
  { top: '48%', right: '42%', size: 11, delay: '1.8s', dur: '5.8s', opacity: 0.6 },
  { top: '35%', left: '48%', size: 12, delay: '3.1s', dur: '6.2s', opacity: 0.65 },
  { top: '15%', right: '45%', size: 14, delay: '2s', dur: '5.5s', opacity: 0.7 },
  { top: '90%', left: '22%', size: 13, delay: '1.3s', dur: '6s', opacity: 0.6 },
  { top: '8%', left: '55%', size: 11, delay: '2.4s', dur: '5.2s', opacity: 0.65 },
  { top: '58%', left: '52%', size: 12, delay: '0.5s', dur: '6.8s', opacity: 0.6 },
]

const FlowerSpot = ({ spot }) => (
  <div
    className="absolute animate-[float_8s_ease-in-out_infinite]"
    style={{
      top: spot.top,
      left: spot.left,
      right: spot.right,
      animationDelay: spot.delay,
      animationDuration: spot.dur,
      opacity: spot.opacity ?? 1,
    }}
  >
    <FloatingFlower size={spot.size} />
  </div>
)

const FlowerField = () => (
  <>
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-[0.25] dark:opacity-[0.16]" aria-hidden>
      {flowerSpots.map((s, i) => (
        <FlowerSpot key={`main-${i}`} spot={s} />
      ))}
    </div>
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-[0.22] dark:opacity-[0.15]" aria-hidden>
      {flowerSpotsAccent.map((s, i) => (
        <FlowerSpot key={`accent-${i}`} spot={s} />
      ))}
    </div>
  </>
)

export default FlowerField
