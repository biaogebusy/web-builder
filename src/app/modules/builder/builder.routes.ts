import { BuilderState } from '@core/state/BuilderState';
import { CONTENT_EDITOR } from '@core/token/content-editor.token';
import { Routes } from '@angular/router';
import { BuilderComponent } from './builder.component';
import { BuilderUiuxComponent } from './sidebar/builder-uiux/builder-uiux.component';
import { BuilderSettingsComponent } from './sidebar/builder-settings/builder-settings.component';
import { PageListComponent } from './sidebar/page-list/page-list.component';
import { BuilderWorkspaceComponent } from './main/builder-workspace/builder-workspace.component';
import { ManagePageComponent } from './main/manage-page/manage-page.component';
import { BuilderPageComponent } from './sidebar/builder-page/builder-page.component';
import {
  BUILDER_CURRENT_PAGE,
  UIUX,
  BUILDER_CONFIG,
  BUILDER_FULL_SCREEN,
  DEBUG_ANIMATE,
} from '@core/token/token-providers';
import {
  builderCurrentPageFactory,
  builderFullScreenFactory,
  debugAnimateFactory,
} from '@core/factory/builder-factory';
import { getBuilderConfig, uiuxFactory } from '@core/factory/factory';
import { MONACO_EDITOR_CONFIG_PROVIDER } from '@core/config/monaco-editor.config';
import { unsavedChangesGuard } from '@core/guards/unsaved-changes.guard';

export const routes: Routes = [
  {
    path: '',
    component: BuilderComponent,
    providers: [
      MONACO_EDITOR_CONFIG_PROVIDER,
      { provide: CONTENT_EDITOR, useExisting: BuilderState },
      {
        provide: BUILDER_CONFIG,
        useFactory: getBuilderConfig,
      },
      {
        provide: UIUX,
        useFactory: uiuxFactory,
      },
      {
        provide: BUILDER_CURRENT_PAGE,
        useFactory: builderCurrentPageFactory,
      },
      {
        provide: BUILDER_FULL_SCREEN,
        useFactory: builderFullScreenFactory,
      },
      {
        provide: DEBUG_ANIMATE,
        useFactory: debugAnimateFactory,
      },
    ],
    children: [
      {
        path: '',
        component: BuilderWorkspaceComponent,
        children: [
          {
            path: '',
            component: BuilderUiuxComponent,
            data: { titleKey: 'BUILDER.UIUX.PAGE_TITLE' },
          },
          {
            path: 'pages/:name',
            component: BuilderPageComponent,
          },
          {
            path: 'page-list',
            component: PageListComponent,
            data: { titleKey: 'BUILDER.PAGE_LIST.PAGE_TITLE' },
          },
          {
            path: 'settings',
            component: BuilderSettingsComponent,
            data: { titleKey: 'BUILDER.SETTINGS.PAGE_TITLE' },
          },
        ],
      },
      {
        path: 'hub',
        loadComponent: () => import('./hub/hub.component').then(m => m.HubComponent),
        data: { titleKey: 'BUILDER.HUB.PAGE_TITLE' },
      },
      {
        path: 'config-check',
        loadComponent: () =>
          import('./main/config-check/config-check.component').then(m => m.ConfigCheckComponent),
        data: { titleKey: 'BUILDER.CONFIG_CHECK.TITLE' },
      },
      {
        path: 'edit-builder',
        loadComponent: () => import('./main/edit-builder/edit-builder.component')
          .then(m => m.EditBuilderComponent),
        canDeactivate: [unsavedChangesGuard],
        data: { titleKey: 'BUILDER.EDIT_BUILDER.TITLE' },
      },
      {
        path: 'edit-branding',
        loadChildren: () => import('./main/edit-branding/edit-branding.routes').then(m => m.routes),
      },
      {
        path: 'node',
        loadChildren: () => import('./node/node.routes').then(m => m.routes),
      },
      {
        path: '**',
        component: ManagePageComponent,
        data: { titleKey: 'BUILDER.WORKSPACE.PAGE_TITLE' },
      },
    ],
  },
];
