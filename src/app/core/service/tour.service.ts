import { DestroyRef, Injectable, inject, DOCUMENT } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatDialog } from '@angular/material/dialog';
import introJs from 'intro.js';

@Injectable({
  providedIn: 'root',
})
export class TourService {
  private doc = inject(DOCUMENT);
  private dialog = inject(MatDialog);
  private startup?: ReturnType<typeof setTimeout>;
  private guide?: ReturnType<typeof introJs>;

  constructor() {
    this.dialog.afterOpened.pipe(takeUntilDestroyed()).subscribe(() => this.stop());
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  /** Start the configured guide unless a dialog owns the current interaction. */
  init(config: any): void {
    this.stop();
    if (this.dialog.openDialogs.length) return;
    const { steps, delay, ...args } = config;
    this.startup = setTimeout(() => {
      this.startup = undefined;
      if (this.dialog.openDialogs.length) return;
      const stepsConfig = steps.map((item: any) => {
        if (item.element) {
          return {
            element: this.doc.querySelector(item.element),
            intro: item.intro,
          };
        } else {
          return item;
        }
      });
      this.guide = introJs().setOptions({ steps: stepsConfig, ...args });
      void this.guide.start();
    }, delay);
  }

  private stop(): void {
    clearTimeout(this.startup);
    this.startup = undefined;
    void this.guide?.exit(true);
    this.guide = undefined;
  }
}
