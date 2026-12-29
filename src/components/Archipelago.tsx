import { GROUPS } from '../data/board'
import type { GroupId } from '../game/types'

/** Garis pantai yang disederhanakan: pasangan bujur dan lintang. */
export const ISLANDS: [GroupId, string][] = [
  ['sumatera', '95.3,5.6 97.5,5.2 98.7,3.8 100.4,2.3 101.5,1.8 103,.5 103.6,-1 104.9,-2.3 106,-3 105.8,-5.8 104.6,-5.8 102.3,-4 100.9,-2.2 100.3,-.8 99,.3 98.7,1.7 97.6,2.9'],
  ['jawa', '105.2,-6.8 106,-5.9 108.3,-6.6 110.4,-6.9 110.9,-6.4 111.6,-6.7 112.7,-6.9 113,-7.6 114.4,-7.8 114.4,-8.7 111,-8.3 108.5,-7.8 106.4,-7.4'],
  ['kalimantan', '109,1.5 109.6,2 110.5,.9 112,1.4 114,1.5 115,2.6 115.6,4.2 117.6,4.2 117.9,2 119,1 117.6,.2 117.5,-.9 116.3,-2 116.3,-3.6 114.7,-4.1 113,-3.2 111.8,-3.4 110.2,-2.9 110,-1.4 109.1,-.3'],
  ['sulawesi', '119.8,.2 120.2,1.2 122,1 124.5,1.6 125.2,1.5 124.3,.4 122,.5 120.3,.5 120.1,-.9 121.4,-.9 123.3,-.9 121.9,-1.8 122.4,-3.3 122.7,-4.6 121.6,-4.8 121.3,-2.9 120.4,-2.9 120.4,-5.5 119.5,-5.5 119.5,-3.5 118.9,-2.8 119.6,-.8'],
  ['balinusra', '114.7,-8.2 115.6,-8.3 115.2,-8.8'],
  ['balinusra', '116,-8.4 116.6,-8.4 116.3,-8.9'],
  ['balinusra', '117,-8.6 119,-8.4 118.9,-8.8 117.1,-9'],
  ['balinusra', '119.9,-8.4 122.8,-8.3 122.6,-8.7 120,-8.8'],
  ['balinusra', '119.2,-9.6 120.6,-10 120.2,-10.3'],
  ['balinusra', '123.6,-10.2 126.8,-8.4 127,-8.7 124.2,-10.2'],
  ['timur', '127.6,1.8 128,1 128.6,.8 128,.3 128.3,-.6 127.7,0'],
  ['timur', '126.1,-3.2 127.1,-3.2 126.8,-3.7'],
  ['timur', '128,-3.1 130.7,-3 130.2,-3.4 128.3,-3.4'],
  ['timur', '131,-.8 132.8,-.4 134,-.8 134.2,-2 135,-3.2 136,-2.3 137.8,-1.5 141,-2.6 141,-9.1 139.5,-8.1 138,-8.3 138.9,-6.8 138,-5.5 135.5,-4.4 133.8,-3.8 132.9,-4 132.8,-2.8 133.7,-2.3 132,-2.1 131,-1.4'],
]

const points = (coords: string) =>
  coords
    .split(' ')
    .map((pair) => {
      const [lon, lat] = pair.split(',').map(Number)
      return `${((lon - 94) * 8).toFixed(1)},${((7 - lat) * 8).toFixed(1)}`
    })
    .join(' ')

/** Peta kepulauan dengan warna yang sama seperti pita tanah di papan. */
export function Archipelago({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 384 146" className={className} aria-hidden>
      {[
        { width: 13, fill: '#7fd0d3', opacity: 0.22 },
        { width: 7, fill: '#a9e4e0', opacity: 0.4 },
      ].map(({ width, fill, opacity }) => (
        <g key={width} fill={fill} stroke={fill} strokeWidth={width} strokeLinejoin="round" opacity={opacity}>
          {ISLANDS.map(([, coords]) => <polygon key={coords} points={points(coords)} />)}
        </g>
      ))}
      {ISLANDS.map(([group, coords]) => (
        <polygon key={coords} points={points(coords)} fill={GROUPS[group].color} stroke={GROUPS[group].color} strokeWidth="2.6" strokeLinejoin="round" />
      ))}
    </svg>
  )
}
