import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  OnInit,
  inject,
  input
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { ScreenState } from '@core/state/screen/ScreenState';
import { ScreenService } from '@core/service/screen.service';
import { ReqRolesDirective } from '@core/directive/req-roles.directive';
import { SafeHtmlPipe } from '@core/pipe/safe-html.pipe';
import { IconComponent } from '@uiux/widgets/icon/icon.component';
import { LinkComponent } from '@uiux/widgets/link/link.component';
import { AccordionMenuComponent } from '../../accordion-menu/accordion-menu.component';

@Component({
  selector: 'app-menu-item',
  templateUrl: './menu-item.component.html',
  styleUrls: ['./menu-item.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatListModule,
    MatMenuModule,
    ReqRolesDirective,
    SafeHtmlPipe,
    IconComponent,
    LinkComponent,
    AccordionMenuComponent,
  ],
})
export class MenuItemComponent implements OnInit {
  readonly content = input<any>();
  readonly mobileMenu = input<any>();
  showXs: boolean;
  private screen = inject(ScreenState);
  private cd = inject(ChangeDetectorRef);
  private screenService = inject(ScreenService);
  private destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    if (this.screenService.isPlatformBrowser()) {
      this.screen
        .mqAlias$()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(alia => {
          this.showXs = alia.includes('xs');
          this.cd.detectChanges();
        });
    }
  }
}
