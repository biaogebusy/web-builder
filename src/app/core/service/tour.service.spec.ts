import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import introJs from 'intro.js';
import { vi, type MockInstance } from 'vitest';
import { TourService } from './tour.service';

const guidePrototype = Object.getPrototypeOf(introJs()) as ReturnType<typeof introJs>;

describe('TourService dialog interaction', () => {
  let opened: Subject<unknown>;
  let dialogs: unknown[];
  let service: TourService;
  let start: MockInstance<ReturnType<typeof introJs>['start']>;
  let exit: MockInstance<ReturnType<typeof introJs>['exit']>;
  let options: MockInstance<ReturnType<typeof introJs>['setOptions']>;
  const config = { delay: 100, steps: [{ intro: 'Guide step' }], nextLabel: 'Next' };

  beforeEach(() => {
    vi.useFakeTimers();
    start = vi.spyOn(guidePrototype, 'start').mockResolvedValue(guidePrototype);
    exit = vi.spyOn(guidePrototype, 'exit').mockResolvedValue(guidePrototype);
    options = vi.spyOn(guidePrototype, 'setOptions');
    opened = new Subject();
    dialogs = [];
    TestBed.configureTestingModule({ providers: [
      { provide: MatDialog, useValue: { afterOpened: opened, openDialogs: dialogs } },
    ] });
    service = TestBed.inject(TourService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('keeps the configured delay and starts a guide without a dialog', () => {
    service.init(config);
    vi.advanceTimersByTime(99);
    expect(start).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(start).toHaveBeenCalledOnce();
    expect(options).toHaveBeenCalledWith({ steps: config.steps, nextLabel: 'Next' });
  });

  it('does not start a guide above an already open dialog', () => {
    dialogs.push({});
    service.init(config);
    dialogs.pop();
    vi.advanceTimersByTime(100);
    expect(start).not.toHaveBeenCalled();
  });

  it('cancels a delayed guide even when the dialog closes before its delay', () => {
    service.init(config);
    opened.next({});
    vi.advanceTimersByTime(100);
    expect(start).not.toHaveBeenCalled();
  });

  it('ends an active guide when a dialog opens', () => {
    service.init(config);
    vi.advanceTimersByTime(100);
    opened.next({});
    expect(exit).toHaveBeenCalledExactlyOnceWith(true);
    opened.next({});
    expect(exit).toHaveBeenCalledOnce();
  });

  it('replaces a pending guide without letting its old timer start another guide', () => {
    service.init(config);
    service.init({ ...config, delay: 200 });
    vi.advanceTimersByTime(100);
    expect(start).not.toHaveBeenCalled();
    vi.advanceTimersByTime(100);
    expect(start).toHaveBeenCalledOnce();
  });

  it('cancels delayed startup when the service is destroyed', () => {
    service.init(config);
    TestBed.resetTestingModule();
    vi.advanceTimersByTime(100);
    expect(start).not.toHaveBeenCalled();
  });

  it('ends the active guide and releases dialog handling when the service is destroyed', () => {
    service.init(config);
    vi.advanceTimersByTime(100);
    TestBed.resetTestingModule();
    expect(exit).toHaveBeenCalledExactlyOnceWith(true);
    opened.next({});
    expect(exit).toHaveBeenCalledOnce();
  });
});
