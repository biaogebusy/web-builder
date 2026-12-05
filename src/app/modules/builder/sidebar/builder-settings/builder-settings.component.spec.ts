import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { BuilderService } from '@core/service/builder.service';
import { provideBuilderMocks } from '@modules/builder/testing/mocks';

import { BuilderSettingsComponent } from './builder-settings.component';

describe('BuilderSettingsComponent', () => {
  let component: BuilderSettingsComponent;
  let fixture: ComponentFixture<BuilderSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BuilderSettingsComponent],
      providers: [provideRouter([]), ...provideBuilderMocks()],
    }).compileComponents();

    fixture = TestBed.createComponent(BuilderSettingsComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it.each(['/core/builder', '/en/core/builder'])(
    'opens Builder menu configuration with the selected UUID and language (%s)', url => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    component.onJson({ url, uuid: 'builder-en', langcode: 'en' });
    expect(navigate).toHaveBeenCalledWith(['/builder/edit-builder'], {
      queryParams: { uuid: 'builder-en', langcode: 'en' },
    });
  });

  it('retains the JSON settings drawer for other configurations', () => {
    const open = vi.spyOn(TestBed.inject(BuilderService), 'openPageSetting');
    component.onJson({ url: '/core/base', uuid: 'base', langcode: 'zh-hans' });
    expect(open).toHaveBeenCalledWith({ uuid: 'base', langcode: 'zh-hans' },
      '/api/v1/node/json', 'include=uid&noCache=true');
  });
});
