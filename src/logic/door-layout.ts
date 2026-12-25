export const IMAGE_WIDTH = 941;
export const IMAGE_HEIGHT = 1672;

export type Point = { x: number; y: number };

// centres of the four windows: 0 top-left, 1 top-right, 2 bottom-left, 3 bottom-right. 
export const NODES: Point[] = [
  { x: 370, y: 586 },
  { x: 573, y: 586 },
  { x: 370, y: 795 },
  { x: 573, y: 795 },
];


export type DoorRect = { left: number; top: number; width: number; height: number; scale: number };

// fills a phone screen with the door; on wide screens shows the whole picture instead
export function fitDoor(width: number, height: number): DoorRect {
  const scaleX = width / IMAGE_WIDTH;
  const scaleY = height / IMAGE_HEIGHT;
  const scale = width / height > 0.8 ? Math.min(scaleX, scaleY) : Math.max(scaleX, scaleY);
  return {
    left: (width - IMAGE_WIDTH * scale) / 2,
    top: (height - IMAGE_HEIGHT * scale) / 2,
    width: IMAGE_WIDTH * scale,
    height: IMAGE_HEIGHT * scale,
    scale,
  };
}
