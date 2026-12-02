import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  forwardRef,
  inject,
  input,
  output,
} from '@angular/core';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { IMainMenu } from '@core/interface/branding/IBranding';
import { IconComponent } from '@uiux/widgets/icon/icon.component';
import { BrandingRoleMenuComponent } from '../edit-branding/branding-role-menu/branding-role-menu.component';
import {
  appendBrandingItem,
  moveBrandingItems,
  removeBrandingItem,
  updateBrandingItem,
  withReqRoles,
} from '../edit-branding/branding-menu.util';

/** Edits or previews a recursive menu without executing links or dynamic menu requests. */
@Component({
  selector: 'app-builder-menu-tree',
  templateUrl: './builder-menu-tree.component.html',
  styleUrl: './builder-menu-tree.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TranslateModule,
    DragDropModule,
    IconComponent,
    BrandingRoleMenuComponent,
    forwardRef(() => BuilderMenuTreeComponent),
  ],
})
export class BuilderMenuTreeComponent {
  /** Entries at the current depth. */
  readonly items = input.required<IMainMenu[]>();
  /** Preview mode exposes no navigation or editing controls. */
  readonly preview = input(false);
  /** Hierarchical input identity for labels and focus recovery. */
  readonly path = input('menu');
  /** Complete next sibling list. */
  readonly itemsChange = output<IMainMenu[]>();
  private readonly translate = inject(TranslateService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Adds an unrestricted entry to the current level. */
  add(): void {
    this.itemsChange.emit(
      appendBrandingItem(this.items(), {
        label: this.translate.instant('BUILDER.EDIT_BUILDER.NEW_MENU'),
        href: '',
      })
    );
  }

  /** Replaces one field while retaining all other entry fields. */
  update(index: number, field: string, value: unknown): void {
    this.itemsChange.emit(updateBrandingItem(this.items(), index, field, value));
  }

  /** Updates the SVG name while retaining other icon options. */
  icon(index: number, svg: string): void {
    this.update(index, 'icon', { ...this.items()[index].icon, svg });
  }

  /** Changes role visibility while retaining unrelated parameters. */
  roles(index: number, roles: string[]): void {
    this.update(index, 'params', withReqRoles(this.items()[index].params, roles));
  }

  /** Removes the selected entry and its descendants from the draft. */
  remove(index: number): void {
    this.itemsChange.emit(removeBrandingItem(this.items(), index));
  }

  /** Reorders siblings and retains keyboard focus on the moved entry. */
  move(previous: number, current: number, focus = false): void {
    this.itemsChange.emit(moveBrandingItems(this.items(), previous, current));
    if (focus) {
      this.host.nativeElement
        .querySelector<HTMLInputElement>(`[id="${this.path()}-${current}-label"]`)
        ?.focus();
    }
  }
}
