import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { UserService } from '@core/service/user.service';
import { provideCoreMocks } from '@core/testing/mocks';
import { isMatchCurrentRole } from '@core/util/auth-token.util';
import { USER } from '@core/token/token-providers';
import type { IUser } from '@core/interface/IUser';

import { MenuItemComponent } from './menu-item.component';

describe('MenuItemComponent', () => {
  let fixture: ComponentFixture<MenuItemComponent>;
  const user = signal<IUser | false>(false);

  beforeEach(async () => {
    user.set(false);
    await TestBed.configureTestingModule({
      imports: [MenuItemComponent],
      providers: [
        provideRouter([]),
        ...provideCoreMocks(),
        { provide: USER, useValue: user },
        {
          provide: UserService,
          useValue: {
            // Same role rule as UserService.checkShow, without its HTTP dependencies.
            checkShow: (content: { params?: { reqRoles?: string[] } }, current?: IUser) =>
              !content.params?.reqRoles?.length ||
              (!!current &&
                isMatchCurrentRole(content.params.reqRoles, current.current_user.roles)),
          },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(MenuItemComponent);
  });

  it('should create', async () => {
    await fixture.whenStable();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('shows role-restricted groups and links only to users with a required role', async () => {
    fixture.componentRef.setInput('content', [
      {
        label: 'Open',
        child: [
          { label: 'Public', href: '/public' },
          { label: 'Members', href: '/members', params: { reqRoles: ['vip'] } },
        ],
      },
      { label: 'Staff', params: { reqRoles: ['webmaster'] }, child: [{ label: 'Desk', href: '/desk' }] },
    ]);
    const text = async () => {
      await fixture.whenStable();
      return fixture.nativeElement.textContent as string;
    };

    const anonymous = await text();
    expect(anonymous).toContain('Public');
    expect(anonymous).not.toContain('Members');
    expect(anonymous).not.toContain('Staff');
    expect(anonymous).not.toContain('Desk');

    user.set({ current_user: { uid: '7', name: 'vip', roles: ['vip'] } } as IUser);
    const member = await text();
    expect(member).toContain('Members');
    expect(member).not.toContain('Staff');
  });
});
