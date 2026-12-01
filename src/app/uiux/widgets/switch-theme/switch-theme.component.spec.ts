import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideUiuxMocks } from '@uiux/testing/mocks';
import { Subject } from 'rxjs';
import type { ITheme } from '@core/interface/IAppConfig';
import { ApiService } from '@core/service/api.service';
import { CORE_CONFIG } from '@core/token/token-providers';

import { SwitchThemeComponent } from './switch-theme.component';

describe('SwitchThemeComponent', () => {
  let component: SwitchThemeComponent;
  let fixture: ComponentFixture<SwitchThemeComponent>;
  let config: { theme?: ITheme[] };
  let configLoadDone$: Subject<boolean>;
  const chineseThemes = [{ name: '蓝色主题', style: 'light-theme' }];
  const englishThemes = [{ name: 'Blue theme', style: 'light-theme' }];

  beforeEach(async () => {
    config = { theme: chineseThemes };
    configLoadDone$ = new Subject<boolean>();
    await TestBed.configureTestingModule({
      imports: [SwitchThemeComponent],
      providers: [
        provideRouter([]),
        ...provideUiuxMocks(),
        { provide: CORE_CONFIG, useValue: config },
        { provide: ApiService, useValue: { configLoadDone$ } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SwitchThemeComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the initial configuration before a completion event', () => {
    expect(component.themes()).toEqual(chineseThemes);
  });

  it('refreshes themes on consecutive identical completion notifications', () => {
    expect(component.themes()).toEqual(chineseThemes);
    config.theme = englishThemes;
    configLoadDone$.next(true);
    expect(component.themes()).toEqual(englishThemes);
    config.theme = chineseThemes;
    configLoadDone$.next(true);
    expect(component.themes()).toEqual(chineseThemes);
  });

  it('hides failed configuration and restores controls after recovery', () => {
    fixture.detectChanges();
    configLoadDone$.next(true);
    delete config.theme;
    configLoadDone$.next(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[aria-label="switch theme"]')).toBeNull();
    config.theme = englishThemes;
    configLoadDone$.next(true);
    fixture.detectChanges();
    expect(component.themes()).toEqual(englishThemes);
    expect(fixture.nativeElement.querySelector('[aria-label="switch theme"]')).not.toBeNull();
  });

  it('recovers when the component starts without themes', () => {
    fixture.destroy();
    delete config.theme;
    fixture = TestBed.createComponent(SwitchThemeComponent);
    component = fixture.componentInstance;
    expect(component.themes()).toBeUndefined();
    configLoadDone$.next(true);
    expect(component.themes()).toBeUndefined();
    config.theme = chineseThemes;
    configLoadDone$.next(true);
    expect(component.themes()).toEqual(chineseThemes);
  });
});
