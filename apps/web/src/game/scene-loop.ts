/**
 * Shared scene lifecycle. Keep animation promises progressing offscreen, but
 * skip pose updates and GPU work until the canvas is visible again. Visibility
 * comes from IntersectionObserver, never a layout read on each frame/scroll.
 *
 * `update(now)` may return how long the scene can sleep (ms) before it needs
 * the next frame — an idle board only redraws a few times a second. Long
 * sleeps wait on a timer instead of waking the page every display frame;
 * `wake()` (input, a new move, any change) cuts a sleep short.
 */
export class SceneLoop {
  private raf = 0;
  private timer = 0;
  private intersects = false;
  private disposed = false;
  private observer: IntersectionObserver;

  constructor(
    container: HTMLElement,
    private update: (now: number) => number | void,
    private onPause?: () => void
  ) {
    this.observer = new IntersectionObserver(([entry]) => {
      this.intersects = !!entry?.isIntersecting;
      this.sync();
    });
    this.observer.observe(container);
    document.addEventListener("visibilitychange", this.sync);
  }

  private get running() {
    return !this.disposed && this.intersects && !document.hidden;
  }

  private sync = () => {
    if (this.running) this.wake();
    else {
      this.stop();
      this.onPause?.();
    }
  };

  private stop() {
    cancelAnimationFrame(this.raf);
    clearTimeout(this.timer);
    this.raf = 0;
    this.timer = 0;
  }

  /** Run the next frame as soon as the display allows. */
  wake = () => {
    if (!this.running || this.raf) return;
    clearTimeout(this.timer);
    this.timer = 0;
    this.raf = requestAnimationFrame(this.frame);
  };

  private frame = (now: number) => {
    this.raf = 0;
    if (!this.running) return;
    const sleep = this.update(now) ?? 0;
    if (!this.running || this.raf) return;
    // Sleeping less than ~2 display frames: just ask for the next frame.
    if (sleep < 24) this.raf = requestAnimationFrame(this.frame);
    else
      this.timer = window.setTimeout(() => {
        this.timer = 0;
        this.wake();
      }, sleep - 8);
  };

  dispose() {
    this.disposed = true;
    this.stop();
    this.observer.disconnect();
    document.removeEventListener("visibilitychange", this.sync);
  }
}
