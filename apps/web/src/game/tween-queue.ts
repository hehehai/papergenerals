interface Tween {
  start: number;
  duration: number;
  update: (progress: number) => void;
  done: () => void;
  timer: ReturnType<typeof setTimeout>;
}

/** Wall-clock tweens shared by the board and workshop capture previews. */
export class TweenQueue {
  private pending: Tween[] = [];

  get size() {
    return this.pending.length;
  }

  add(duration: number, update: (progress: number) => void) {
    return new Promise<void>((done) => {
      const start = performance.now();
      const tween = {
        start,
        duration,
        update,
        done,
        timer: setTimeout(() => this.finish(tween), duration),
      };
      this.pending.push(tween);
    });
  }

  advance(now: number) {
    for (let i = this.pending.length - 1; i >= 0; i--) {
      const tween = this.pending[i]!;
      const progress = Math.min(1, (now - tween.start) / tween.duration);
      if (progress >= 1) {
        this.finish(tween);
      } else tween.update(progress);
    }
  }

  /** A position/variant reset releases waiters without applying old poses. */
  clear() {
    for (const tween of this.pending.splice(0)) {
      clearTimeout(tween.timer);
      tween.done();
    }
  }

  private finish(tween: Tween) {
    const index = this.pending.indexOf(tween);
    if (index < 0) return;
    this.pending.splice(index, 1);
    clearTimeout(tween.timer);
    tween.update(1);
    tween.done();
  }
}
