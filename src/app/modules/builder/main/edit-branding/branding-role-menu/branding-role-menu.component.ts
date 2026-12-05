import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { TranslateModule } from '@ngx-translate/core';
import { IRoleOption, RoleListService } from '@modules/builder/service/role-list.service';

/** Selects the roles that may see one branding menu entry (`params.reqRoles`). */
@Component({
  selector: 'app-branding-role-menu',
  templateUrl: './branding-role-menu.component.html',
  styleUrl: './branding-role-menu.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule, MatMenuModule, TranslateModule],
})
export class BrandingRoleMenuComponent {
  /** Role machine names currently required by the entry; empty means visible to everyone. */
  readonly roles = input<readonly string[] | undefined>();
  /** Emits the complete next selection. */
  readonly rolesChange = output<string[]>();

  private readonly roleList = inject(RoleListService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly available = signal<IRoleOption[]>([]);

  readonly state = signal<'idle' | 'loading' | 'ready' | 'error'>('idle');
  readonly selected = computed(() => [...(this.roles() ?? [])]);
  // Keep saved roles that the CMS no longer lists, or that failed to load, removable.
  readonly options = computed<IRoleOption[]>(() => {
    const available = this.available();
    const known = new Set(available.map(role => role.id));
    return [
      ...available,
      ...this.selected()
        .filter(id => !known.has(id))
        .map(id => ({ id, label: id })),
    ];
  });

  /** Reads the role list when the menu first opens, and again after a failure. */
  load(): void {
    if (this.state() === 'loading' || this.state() === 'ready') return;
    this.state.set('loading');
    this.roleList
      .getRoles()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: roles => {
          this.available.set(roles);
          this.state.set('ready');
        },
        error: () => this.state.set('error'),
      });
  }

  /** Emits a role toggle while retaining the open menu for further selections. */
  toggle(id: string, event: Event): void {
    // Keep the menu open for multiple selections.
    event.stopPropagation();
    const selected = this.selected();
    this.rolesChange.emit(
      selected.includes(id) ? selected.filter(role => role !== id) : [...selected, id]
    );
  }
}
