import type { BackgroundOption } from '../types'

export const backgrounds: BackgroundOption[] = [
  {
    id: 'bg-1',
    name: 'Matchday',
    description: 'Stadium lights with both action cutouts',
    src: 'backgrounds/bg-1.jpg',
  },
  {
    id: 'bg-2',
    name: 'Floodlights',
    description: 'Clean stadium atmosphere',
    src: 'backgrounds/bg-2.jpg',
  },
  {
    id: 'bg-3',
    name: 'Left Wing',
    description: 'Left-side action cutout',
    src: 'backgrounds/bg-3.jpg',
  },
  {
    id: 'bg-4',
    name: 'Right Wing',
    description: 'Right-side action cutout',
    src: 'backgrounds/bg-4.jpg',
  },
  {
    id: 'bg-5',
    name: 'Night Pitch',
    description: 'Dark green abstract texture',
    src: 'backgrounds/bg-5.jpg',
  },
]

export const backgroundById = new Map(backgrounds.map((background) => [background.id, background]))

export function getBackground(id: string): BackgroundOption {
  return backgroundById.get(id) ?? backgrounds[0]
}
