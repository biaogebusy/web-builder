import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { By } from '@angular/platform-browser';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { MatIconTestingModule } from '@angular/material/icon/testing';
import { MatDrawer } from '@angular/material/sidenav';
import { provideRouter } from '@angular/router';
import type { IPage } from '@core/interface/IAppConfig';
import { ContentState } from '@core/state/ContentState';
import { provideCoreMocks } from '@core/testing/mocks';
import { PAGE_CONTENT, USER } from '@core/token/token-providers';

import { PageComponent } from './page.component';

describe('PageComponent', () => {
  let component: PageComponent;
  let fixture: ComponentFixture<PageComponent>;
  const pageContent = signal<IPage | undefined>(undefined);

  beforeEach(async () => {
    pageContent.set(undefined);
    await TestBed.configureTestingModule({
      imports: [PageComponent, MatIconTestingModule],
      providers: [
        provideRouter([]), provideNoopAnimations(), ...provideCoreMocks(),
        { provide: PAGE_CONTENT, useValue: pageContent },
        { provide: USER, useValue: signal({ uid: '1' }) },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PageComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  afterEach(() => document.documentElement.classList.remove('drawer-disable-scroll'));

  it('synchronizes a Material close so the page unlocks and the drawer can reopen', async () => {
    const state = TestBed.inject(ContentState);
    pageContent.set({ title: 'Page', body: [] });
    state.drawerContent.set({ title: 'Drawer', body: [] });
    fixture.detectChanges();
    await fixture.whenStable();
    state.drawerOpened.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    const drawer = fixture.debugElement.query(By.css('.drawer-right')).componentInstance as MatDrawer;
    await vi.waitFor(() => {
      expect(document.documentElement.classList.contains('drawer-disable-scroll')).toBe(true);
    });

    await drawer.close();
    await fixture.whenStable();
    expect(state.drawerOpened()).toBe(false);
    expect(document.documentElement.classList.contains('drawer-disable-scroll')).toBe(false);

    state.drawerOpened.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(drawer.opened).toBe(true);
    await drawer.close();
    await fixture.whenStable();
  });

  it('shows the default notice only when no custom 404 body is available', () => {
    pageContent.set({ title: '', body: [], unavailable: true });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.public-unavailable')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.public-unavailable app-text .text-body'))
      .not.toBeNull();

    pageContent.set({ title: 'Not found', body: [{ type: 'text' }], unavailable: true, nid: '404' });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.public-unavailable')).toBeNull();
    expect(fixture.nativeElement.querySelector('app-dynamic-component')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.page-toolbar')).toBeNull();
  });

  it('retains editing on a normal direct visit to the published /404 page', () => {
    pageContent.set({ title: 'Not found', body: [], nid: '404' });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.page-toolbar')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.public-unavailable')).toBeNull();
  });
});
