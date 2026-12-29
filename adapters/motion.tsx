import { h } from "preact";
import type { ComponentChildren, JSX } from "preact";

// Preact applies final visual states immediately. Keep animation props off the DOM.
type State = {
  opacity?: number;
  x?: number;
  y?: number;
  scale?: number;
  pointerEvents?: string;
  transition?: object;
};
type Effects = {
  layoutId?: string;
  layoutDependency?: unknown;
  initial?: State | false;
  animate?: State;
  transition?: object;
  exit?: State;
};
export function MotionConfig({
  children,
}: {
  children: ComponentChildren;
  reducedMotion?: string;
}) {
  return <>{children}</>;
}
export const AnimatePresence = MotionConfig;
type Props = Omit<JSX.HTMLAttributes<HTMLElement>, "style" | "ref"> & {
  style?: JSX.CSSProperties;
} & Effects;
function element(tag: "span" | "div"): (props: Props) => JSX.Element {
  return ({ layoutId, layoutDependency, initial, animate, transition, exit, style, ...rest }) => {
    const styles: JSX.CSSProperties = typeof style === "object" ? { ...style } : {};
    if (animate?.opacity !== undefined) styles.opacity = animate.opacity;
    if (animate?.x !== undefined) styles.transform = "translateX(" + animate.x + "px)";
    return h(tag, { ...rest, style: styles });
  };
}
export const motion = { span: element("span"), div: element("div") };
