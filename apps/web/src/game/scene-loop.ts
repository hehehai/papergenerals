/**
 * Shared scene lifecycle. Keep animation promises progressing offscreen, but
 * skip pose updates and GPU work until the canvas is visible again. Visibility
 * comes from IntersectionObserver, never a layout read on each frame/scroll.
 */
export class SceneLoop {
  private raf = 0;
  private intersects = false;
  private disposed = false;
  private observer: IntersectionObserver;

  constructor(
    container: HTMLElement,
    private update: (now: number) => void
  ) {
    this.observer = new IntersectionObserver(([entry]) => {
      this.intersects = !!entry?.isIntersecting;
      this.sync();
    });
    this.observer.observe(container);
    document.addEventListener("visibilitychange", this.sync);
  }

  private sync = () => {
    if (this.disposed) return;
    if (this.intersects && !document.hidden) {
      if (!this.raf) this.raf = requestAnimationFrame(this.frame);
    } else if (this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
  };

  private frame = (now: number) => {
    this.raf = 0;
    if (this.disposed) return;
    if (!this.intersects || document.hidden) return;
    this.update(now);
    this.raf = requestAnimationFrame(this.frame);
  };

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.observer.disconnect();
    document.removeEventListener("visibilitychange", this.sync);
  }
}
