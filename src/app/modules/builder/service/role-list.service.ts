import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { finalize, map, shareReplay, tap } from 'rxjs/operators';
import { ApiService } from '@core/service/api.service';

/** One entry of the CMS role list endpoint (`/api/v3/roles`). */
export interface IRoleOption {
  /** Role machine name, as stored in `params.reqRoles` and in `current_user.roles`. */
  id: string;
  /** Role label in the request language. */
  label: string;
}

/**
 * Lists the CMS roles an editor can select for role-restricted content.
 *
 * Builder-only. Public pages evaluate `params.reqRoles` against the current user and
 * never need the role list.
 */
@Injectable({
  providedIn: 'root',
})
export class RoleListService {
  private readonly api = inject(ApiService);

  // Role selectors are created once per menu row; one read serves all of them.
  private readonly cache = new Map<string, IRoleOption[]>();
  // In-flight requests, dropped on error so reopening a selector can retry.
  private readonly pending = new Map<string, Observable<IRoleOption[]>>();

  /** Reads the selectable roles, labelled in the current interface language. */
  getRoles(): Observable<IRoleOption[]> {
    const { lang } = this.api.getUrlPath(this.api.pageUrl);
    const url = `${this.api.apiUrl}${lang}/api/v3/roles`;
    const cached = this.cache.get(url);
    if (cached) {
      return of(cached);
    }
    const pending = this.pending.get(url);
    if (pending) {
      return pending;
    }
    const request$ = this.api.http.get<IRoleOption[]>(url).pipe(
      map(list =>
        (Array.isArray(list) ? list : [])
          .filter(role => typeof role?.id === 'string' && role.id)
          .map(role => ({ id: role.id, label: role.label || role.id }))
      ),
      tap(list => this.cache.set(url, list)),
      finalize(() => this.pending.delete(url)),
      shareReplay(1)
    );
    this.pending.set(url, request$);
    return request$;
  }
}
