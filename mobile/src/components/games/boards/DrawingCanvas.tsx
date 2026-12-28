import React, { useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Svg, { Path } from 'react-native-svg';
import { Stroke } from '../../../types/realtime';

const SEND_EVERY_MS = 60;
const MIN_STEP = 0.006;
/** The server keeps at most this many numbers per stroke. A longer line continues as a new one. */
const MAX_POINTS = 1100;

/** Rounds the corners by curving through the midpoints. */
function toPath(points: number[], size: number): string {
  const at = (i: number) => [points[i * 2] * size, points[i * 2 + 1] * size];
  const count = points.length / 2;
  const [x0, y0] = at(0);
  if (count === 1) return `M${x0} ${y0} l0.01 0`;
  let d = `M${x0.toFixed(1)} ${y0.toFixed(1)}`;
  for (let i = 1; i < count - 1; i += 1) {
    const [x, y] = at(i);
    const [nx, ny] = at(i + 1);
    d += ` Q${x.toFixed(1)} ${y.toFixed(1)} ${((x + nx) / 2).toFixed(1)} ${((y + ny) / 2).toFixed(1)}`;
  }
  const [x, y] = at(count - 1);
  return `${d} L${x.toFixed(1)} ${y.toFixed(1)}`;
}

const Ink = React.memo<{ stroke: Stroke; size: number }>(({ stroke, size }) => (
  <Path d={toPath(stroke.points, size)} stroke={stroke.color} strokeWidth={stroke.width * size} strokeLinecap="round" strokeLinejoin="round" fill="none" />
));

interface Props {
  size: number;
  canvasId: string;
  strokes: Stroke[];
  /** Lines the partner is still drawing. */
  live: Stroke | null;
  canDraw: boolean;
  color: string;
  width: number;
  onStroke: (stroke: Stroke, done: boolean) => void;
}

/** Positions are shares of the canvas, so the drawing fits any screen. */
export const DrawingCanvas: React.FC<Props> = ({ size, canvasId, strokes, live, canDraw, color, width, onStroke }) => {
  const [mine, setMine] = useState<Stroke | null>(null);
  const current = useRef<Stroke | null>(null);
  const sentAt = useRef(0);
  const latest = useRef({ canvasId, color, width, onStroke, size });
  latest.current = { canvasId, color, width, onStroke, size };

  const pan = useMemo(() => {
    const clamp = (value: number) => Math.round(Math.max(0, Math.min(1, value / latest.current.size)) * 1000) / 1000;
    const begin = (points: number[]) => {
      const { canvasId: canvas, color: ink, width: thickness } = latest.current;
      current.current = { id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`, canvasId: canvas, color: ink, width: thickness, points };
      setMine(current.current);
    };
    const finish = () => {
      if (!current.current) return;
      latest.current.onStroke(current.current, true);
      current.current = null;
      setMine(null);
    };
    return Gesture.Pan()
      .runOnJS(true)
      .minDistance(0)
      .maxPointers(1)
      .enabled(canDraw)
      .onBegin(({ x, y }) => begin([clamp(x), clamp(y)]))
      .onUpdate(({ x, y }) => {
        const stroke = current.current;
        if (!stroke) return;
        const px = clamp(x);
        const py = clamp(y);
        const last = stroke.points.length;
        if (Math.hypot(px - stroke.points[last - 2], py - stroke.points[last - 1]) < MIN_STEP) return;
        current.current = { ...stroke, points: [...stroke.points, px, py] };
        setMine(current.current);
        if (current.current.points.length >= MAX_POINTS) {
          finish();
          return begin([px, py]);
        }
        if (Date.now() - sentAt.current > SEND_EVERY_MS) {
          sentAt.current = Date.now();
          latest.current.onStroke(current.current, false);
        }
      })
      .onFinalize(finish);
  }, [canDraw]);

  const visible = strokes.filter((stroke) => stroke.canvasId === canvasId);
  const partnerInk = live && live.canvasId === canvasId && !visible.some((stroke) => stroke.id === live.id) ? live : null;

  return (
    <GestureDetector gesture={pan}>
      <View style={[styles.paper, { width: size, height: size }]} accessibilityLabel={canDraw ? 'Drawing canvas. Draw with one finger.' : "Your partner's drawing"} collapsable={false}>
        <Svg width={size} height={size}>
          {visible.map((stroke) => (
            <Ink key={stroke.id} stroke={stroke} size={size} />
          ))}
          {partnerInk && <Ink stroke={partnerInk} size={size} />}
          {mine && <Ink stroke={mine} size={size} />}
        </Svg>
      </View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  paper: { backgroundColor: '#FFFFFF', borderRadius: 22, overflow: 'hidden' },
});
