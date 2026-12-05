import {
  Component,
  DestroyRef,
  OnInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { UserService } from '@core/service/user.service';
import { ScreenService } from '@core/service/screen.service';
import { isEmpty } from 'lodash-es';
import { CORE_CONFIG, USER } from '@core/token/token-providers';
import type { ICoreConfig } from '@core/interface/IAppConfig';
import type { IUser } from '@core/interface/IUser';
import { BgComponent } from '@uiux/widgets/bg/bg.component';
import { IconComponent } from '@uiux/widgets/icon/icon.component';
import { ImgComponent } from '@uiux/widgets/img/img.component';
import { filter, takeUntil } from 'rxjs';

@Component({
  selector: 'app-user',
  templateUrl: './user.component.html',
  styleUrls: ['./user.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    MatDividerModule,
    MatIconModule,
    BgComponent,
    IconComponent,
    ImgComponent,
  ],
})
export class UserComponent implements OnInit {
  private coreConfig = inject<ICoreConfig>(CORE_CONFIG);
  private user = inject(USER);

  currentUser: any;
  id: any;

  route = inject(Router);
  cd = inject(ChangeDetectorRef);
  userService = inject(UserService);
  screenService = inject(ScreenService);
  private destroyRef = inject(DestroyRef);

  constructor() {
    // user signal now — read with user()
  }

  ngOnInit(): void {
    if (this.screenService.isPlatformBrowser()) {
      this.getUser();
      this.userService.userSub$
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(user => {
          if (!user) {
            setTimeout(() => {
              this.route.navigate(['/me/login']);
            }, 2000);
          } else {
            window.location.reload();
          }
        });
    }
  }

  /** Keep profile reads owned by the current account across authentication changes. */
  getUser(): any {
    const uid = (this.user() as IUser)?.current_user?.uid;
    if (!uid) {
      void this.route.navigate(['/me/login']);
      return;
    }
    const people = {};
    this.userService
      .getUserById(uid)
      .pipe(
        takeUntil(
          this.userService.userSub$.pipe(
            filter(user => typeof user !== 'object' || user.current_user?.uid !== uid)
          )
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(res => {
      const info = res.data[0];
      if (!info) {
        return;
      }
      const profile = {
        bannerBg: this.getBanner(),
        avatar: {
          src: info?.user_picture?.uri?.url || this.coreConfig.defaultAvatar,
          alt: info.name,
        },
        name: info.name,
        subTitle: info.display_name,
        details: {
          label: '个人资料',
          elements: [
            {
              icon: {
                color: 'warn',
                svg: 'arrow_right',
              },
              label: '邮箱',
              content: info.mail || '没有填写',
            },
            {
              icon: {
                color: 'warn',
                svg: 'arrow_right',
              },
              label: '手机',
              content: info.phone_number || '没有填写',
            },
            {
              icon: {
                color: 'warn',
                svg: 'arrow_right',
              },
              label: '角色',
              content: this.getRoles(info.roles),
            },
          ],
        },
      };
      this.currentUser = Object.assign(people, profile);
      this.cd.detectChanges();
    });
  }

  getBanner(): any {
    return {
      classes: 'bg-fill-width overlay overlay-80',
      img: {
        hostClasses: '',
        src: this.coreConfig?.user?.banner,
      },
    };
  }

  getRoles(roles: any): string[] {
    if (!roles || isEmpty(roles.data)) {
      return ['注册用户'];
    }
    return roles.map((rule: any) => {
      return rule.label;
    });
  }

  logout(): void {
    this.userService.logout();
  }
}
