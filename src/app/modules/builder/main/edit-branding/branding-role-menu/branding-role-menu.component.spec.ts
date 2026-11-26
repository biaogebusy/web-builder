import { TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { Subject, of, throwError } from 'rxjs';
import { IRoleOption, RoleListService } from '@modules/builder/service/role-list.service';
import { BrandingRoleMenuComponent } from './branding-role-menu.component';

describe('BrandingRoleMenuComponent', () => {
  const getRoles = vi.fn();

  function create(roles?: string[]) {
    TestBed.configureTestingModule({
      imports: [BrandingRoleMenuComponent, TranslateModule.forRoot()],
      providers: [{ provide: RoleListService, useValue: { getRoles } }],
    });
    const fixture = TestBed.createComponent(BrandingRoleMenuComponent);
    fixture.componentRef.setInput('roles', roles);
    const emitted: string[][] = [];
    fixture.componentInstance.rolesChange.subscribe(value => emitted.push(value));
    return { menu: fixture.componentInstance, emitted };
  }

  beforeEach(() => getRoles.mockReset());

  it('reads the roles on the first open only and keeps unlisted saved roles selectable', () => {
    getRoles.mockReturnValue(of<IRoleOption[]>([{ id: 'webmaster', label: 'Webmaster' }]));
    const { menu } = create(['retired']);

    expect(getRoles).not.toHaveBeenCalled();
    menu.load();
    menu.load();

    expect(getRoles).toHaveBeenCalledTimes(1);
    expect(menu.state()).toBe('ready');
    expect(menu.options()).toEqual([
      { id: 'webmaster', label: 'Webmaster' },
      { id: 'retired', label: 'retired' },
    ]);
  });

  it('emits the complete next selection without closing the menu', () => {
    const { menu, emitted } = create(['vip']);
    const event = new Event('click');
    const stop = vi.spyOn(event, 'stopPropagation');

    menu.toggle('webmaster', event);
    menu.toggle('vip', event);

    expect(emitted).toEqual([['vip', 'webmaster'], []]);
    expect(stop).toHaveBeenCalledTimes(2);
  });

  it('does not start a second read while one is pending and retries after a failure', () => {
    const pending = new Subject<IRoleOption[]>();
    getRoles.mockReturnValueOnce(pending).mockReturnValueOnce(throwError(() => new Error('x')));
    const { menu } = create();

    menu.load();
    menu.load();
    expect(getRoles).toHaveBeenCalledTimes(1);
    pending.error(new Error('403'));
    expect(menu.state()).toBe('error');

    menu.load();
    expect(getRoles).toHaveBeenCalledTimes(2);
    expect(menu.state()).toBe('error');
  });
});
