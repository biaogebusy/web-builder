import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  HostListener,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MonacoEditorModule } from 'ngx-monaco-editor-v2';
import { EMPTY, Subject, catchError, finalize, map, startWith, switchMap, timeout } from 'rxjs';
import { HasUnsavedChanges } from '@core/guards/unsaved-changes.guard';
import { IMainMenu } from '@core/interface/branding/IBranding';
import { BuilderService } from '@core/service/builder.service';
import { ContentService } from '@core/service/content.service';
import { NodeService } from '@core/service/node.service';
import { UtilitiesService } from '@core/service/utilities.service';
import { getApiLang } from '@core/util/builder-page.util';
import { BtnComponent } from '@uiux/widgets/btn/btn.component';
import { ConfigNode, listConfigNodes } from '@modules/builder/service/config-node.util';
import { buildHubMenu, HUB_MENU_KEYS } from '@modules/builder/hub/hub-entries';
import { DialogComponent } from '@uiux/widgets/dialog/dialog.component';
import {
  BUILDER_CONFIG_ALIAS,
  BuilderConfigDraft,
  parseBuilderConfig,
  readBuilderSnapshot,
} from './builder-config.util';
import { BuilderMenuTreeComponent } from './builder-menu-tree.component';
import { environment } from 'src/environments/environment';

/** Visual editor for the language-specific Builder menu configuration. */
@Component({
  selector: 'app-edit-builder',
  templateUrl: './edit-builder.component.html',
  styleUrl: './edit-builder.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormsModule,
    TranslateModule,
    BtnComponent,
    MatProgressBarModule,
    MonacoEditorModule,
    BuilderMenuTreeComponent,
  ],
})
export class EditBuilderComponent implements OnInit, HasUnsavedChanges {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly nodesService = inject(NodeService);
  private readonly builderService = inject(BuilderService);
  private readonly contentService = inject(ContentService);
  private readonly translate = inject(TranslateService);
  private readonly util = inject(UtilitiesService);
  private readonly dialog = inject(MatDialog);
  private readonly destroyRef = inject(DestroyRef);
  private readonly refresh = new Subject<void>();
  private readonly baseline = signal('');
  private format: string | undefined;

  readonly config = signal<BuilderConfigDraft | null>(null);
  readonly node = signal<ConfigNode | null>(null);
  readonly nodes = signal<ConfigNode[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly jsonError = signal('');
  readonly showJson = signal(false);
  readonly jsonDraft = signal('');
  readonly json = computed(() => (this.config() ? JSON.stringify(this.config(), null, 2) : ''));
  readonly dirty = computed(
    () => this.json() !== this.baseline() || this.jsonDraft() !== this.json()
  );
  readonly canSave = computed(
    () =>
      !!this.node() &&
      !!this.config() &&
      this.dirty() &&
      !this.loading() &&
      !this.saving() &&
      this.jsonDraft() === this.json()
  );
  readonly langs = environment.multiLang ? (environment.langs ?? []) : [];
  readonly fixedMenu = toSignal(
    this.translate.stream(HUB_MENU_KEYS).pipe(map(labels => [buildHubMenu(key => labels[key])])),
    { initialValue: [] }
  );
  readonly monacoOptions = computed(() => ({
    language: 'json',
    automaticLayout: true,
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
    wordWrap: 'on' as const,
    fontSize: 14,
    readOnly: this.saving(),
  }));

  /** Cancels obsolete reads when the route language or refresh request changes. */
  ngOnInit(): void {
    this.route.queryParams
      .pipe(
        switchMap(params =>
          this.refresh.pipe(
            startWith(undefined),
            switchMap(() => {
              this.loading.set(true);
              this.error.set('');
              this.node.set(null);
              this.config.set(null);
              this.baseline.set('');
              this.jsonDraft.set('');
              this.jsonError.set('');
              return listConfigNodes(this.nodesService, BUILDER_CONFIG_ALIAS).pipe(
                timeout(10000),
                switchMap(nodes => {
                  this.nodes.set(nodes);
                  const language =
                    params['langcode'] ||
                    this.nodesService.getLang(this.nodesService.pageUrl)?.langCode;
                  const node = nodes.find(
                    entry =>
                      (!params['uuid'] || entry.uuid === params['uuid']) &&
                      (!language || entry.langcode === language)
                  );
                  if (!node) throw new Error('Missing Builder node');
                  return this.nodesService
                    .fetch(`/api/v1/node/json/${node.uuid}`, '', getApiLang(node.langcode))
                    .pipe(
                      timeout(10000),
                      map(response => ({
                        node,
                        ...readBuilderSnapshot(response, node),
                      }))
                    );
                }),
                map(snapshot => {
                  this.node.set(snapshot.node);
                  this.format = snapshot.format;
                  this.applySaved(snapshot.config);
                }),
                catchError(() => {
                  this.error.set(this.translate.instant('BUILDER.EDIT_BUILDER.LOAD_FAIL'));
                  return EMPTY;
                }),
                finalize(() => this.loading.set(false))
              );
            })
          )
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe();
  }

  /** Includes JSON text that has not been applied yet. */
  hasUnsavedChanges(): boolean {
    return this.dirty() || this.saving();
  }

  /** Protects drafts when the browser closes or reloads the page. */
  @HostListener('window:beforeunload', ['$event'])
  beforeUnload(event: BeforeUnloadEvent): void {
    if (this.hasUnsavedChanges()) event.preventDefault();
  }

  /** Replaces only the menu and keeps other configuration keys. */
  changeMenu(menu: IMainMenu[]): void {
    if (this.saving() || !this.config()) return;
    this.config.update(config => ({ ...config!, menu }));
    this.jsonDraft.set(this.json());
    this.jsonError.set('');
  }

  /** Applies valid JSON exactly, including removed arrays and unknown keys. */
  applyJson(): void {
    if (this.saving()) return;
    try {
      this.config.set(parseBuilderConfig(this.jsonDraft()));
      this.jsonDraft.set(this.json());
      this.jsonError.set('');
    } catch {
      this.jsonError.set(this.translate.instant('BUILDER.EDIT_BUILDER.JSON_INVALID'));
    }
  }

  /** Confirms draft disposal before reloading the current snapshot. */
  reload(): void {
    this.afterDiscard(() => this.refresh.next());
  }

  /** Resolves the selected content language again without retaining the old UUID. */
  switchLang(langcode: string): void {
    if (langcode === this.node()?.langcode) return;
    this.afterDiscard(() => {
      void this.router.navigate([], { relativeTo: this.route, queryParams: { langcode } });
    });
  }

  /** Writes only the text field through the existing authenticated JSON:API service. */
  save(): void {
    const node = this.node();
    const config = this.config();
    if (!node || !config || !this.canSave()) return;
    this.saving.set(true);
    const value = JSON.stringify(config);
    const body = this.format === undefined ? value : { value, format: this.format };
    this.builderService
      .updateAttributes(node, '/api/v1/node/json', { body }, {})
      .pipe(
        map(response => readBuilderSnapshot(response, node)),
        finalize(() => this.saving.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: snapshot => {
          this.contentService.updateBuilderConfig(snapshot.config, node.langcode);
          if (this.node() === node) this.applySaved(snapshot.config);
          this.util.openSnackbar(this.translate.instant('BUILDER.EDIT_BUILDER.SAVED'));
        },
        error: () =>
          this.util.openSnackbar(this.translate.instant('BUILDER.EDIT_BUILDER.SAVE_FAIL')),
      });
  }

  private applySaved(config: BuilderConfigDraft): void {
    this.config.set(config);
    this.baseline.set(this.json());
    this.jsonDraft.set(this.json());
    this.jsonError.set('');
  }

  private afterDiscard(action: () => void): void {
    if (this.saving() || this.loading()) return;
    if (!this.dirty()) {
      action();
      return;
    }
    this.dialog
      .open(DialogComponent, {
        width: '360px',
        data: {
          title: this.translate.instant('BUILDER.EDIT_BUILDER.DISCARD_TITLE'),
          yesLabel: this.translate.instant('BUILDER.EDIT_BUILDER.DISCARD_YES'),
          noLabel: this.translate.instant('BUILDER.EDIT_BUILDER.DISCARD_NO'),
          inputData: {
            content: {
              type: 'text',
              fullWidth: true,
              body: this.translate.instant('BUILDER.EDIT_BUILDER.DISCARD_CONFIRM'),
            },
          },
        },
      })
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(confirmed => {
        if (confirmed) action();
      });
  }
}
