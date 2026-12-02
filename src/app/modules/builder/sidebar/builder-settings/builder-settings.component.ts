import { MatPaginatorIntlCro } from '@core/service/paginator.service';
import { MatPaginatorIntl } from '@angular/material/paginator';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
  input,
} from '@angular/core';
import { PageEvent, MatPaginatorModule } from '@angular/material/paginator';
import { Router } from '@angular/router';
import { SHARE_IMPORTS } from '@share/share-imports';
import { WIDGETS_IMPORTS } from '@uiux/widgets/widgets-imports';
import { IPageList } from '@core/interface/IBuilder';
import { IPager } from '@core/interface/widgets/IWidgets';
import { BuilderService } from '@core/service/builder.service';
import { NodeService } from '@core/service/node.service';
import { UtilitiesService } from '@core/service/utilities.service';
import { BuilderState } from '@core/state/BuilderState';
import { getPageParams } from '@core/util/builder-page.util';
import type { QueryParams } from '@core/util/http-params.util';
import { BaseComponent } from '@uiux/base/base.widget';
import { TranslateService } from '@ngx-translate/core';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

@Component({
  providers: [{ provide: MatPaginatorIntl, useClass: MatPaginatorIntlCro }],
  selector: 'app-builder-settings',
  templateUrl: './builder-settings.component.html',
  styleUrls: ['./builder-settings.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SHARE_IMPORTS, WIDGETS_IMPORTS, MatPaginatorModule],
})
export class BuilderSettingsComponent extends BaseComponent implements OnInit {
  readonly content = input<any>();
  public content$: Observable<any[]>;
  public loading: boolean;
  public pager: IPager;
  private builder = inject(BuilderState);
  private nodeService = inject(NodeService);
  private builderService = inject(BuilderService);
  private cd = inject(ChangeDetectorRef);
  private util = inject(UtilitiesService);
  private router = inject(Router);
  private translate = inject(TranslateService);

  constructor() {
    super();
  }

  ngOnInit(): void {
    this.getNodeJson({ noCache: true });
  }

  onAfterExpand(): void {
    this.builder.cancelFixedShowcase();
  }

  getNodeJson(params: QueryParams | string): void {
    this.loading = true;
    this.content$ = this.nodeService.fetch('/api/v2/node/core', params).pipe(
      catchError(error => {
        if (error.status === 404) {
          this.util.openSnackbar(this.translate.instant('BUILDER.SETTINGS.CHECK_API'), 'ok');
        }
        return of({
          rows: [],
          pager: {
            current_page: null,
            total_pages: 0,
            total_items: 0,
          },
        });
      }),
      map(res => {
        this.loading = false;
        this.cd.detectChanges();
        return this.getLists(res);
      })
    );
  }

  getLists(res: IPageList): any[] {
    this.pager = this.handlePager(res.pager, res.rows.length);
    this.cd.detectChanges();
    return res.rows;
  }

  onJson(page: any): void {
    if (page.url === '/core/builder' || page.url === `/${page.langcode}/core/builder`) {
      void this.router.navigate(['/builder/edit-builder'], {
        queryParams: { uuid: page.uuid, langcode: page.langcode },
      });
      return;
    }
    this.builderService.openPageSetting(
      { uuid: page.uuid, langcode: page.langcode },
      '/api/v1/node/json',
      getPageParams(['uid'])
    );
  }

  onPageChange(page: PageEvent): void {
    this.getNodeJson({ page: page.pageIndex, nocache: true });
  }

  reload(): void {
    this.getNodeJson({ page: 0, nocache: true });
  }

  addJSON(): void {
    this.router.navigate(['/builder/node/add/json']);
  }
}
