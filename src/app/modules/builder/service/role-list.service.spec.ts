import { HttpClient, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ApiService } from '@core/service/api.service';
import { IRoleOption, RoleListService } from './role-list.service';

describe('RoleListService', () => {
  let http: HttpTestingController;

  function setup(lang: string): RoleListService {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ApiService,
          useFactory: () => ({
            apiUrl: '',
            pageUrl: `${lang}/builder`,
            http: TestBed.inject(HttpClient),
            getUrlPath: () => ({ lang }),
          }),
        },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    return TestBed.inject(RoleListService);
  }

  afterEach(() => http.verify());

  it('reads once, normalizes entries and reuses the result', () => {
    const service = setup('/en');
    const results: IRoleOption[][] = [];
    service.getRoles().subscribe(list => results.push(list));
    service.getRoles().subscribe(list => results.push(list));
    http
      .expectOne('/en/api/v3/roles')
      .flush([{ id: 'webmaster', label: 'Webmaster' }, { id: 'vip', label: '' }, { label: 'x' }]);
    service.getRoles().subscribe(list => results.push(list));

    const expected = [
      { id: 'webmaster', label: 'Webmaster' },
      { id: 'vip', label: 'vip' },
    ];
    expect(results).toEqual([expected, expected, expected]);
  });

  it('retries after a failed read', () => {
    const service = setup('');
    let failed = false;
    service.getRoles().subscribe({ error: () => (failed = true) });
    http.expectOne('/api/v3/roles').flush('', { status: 403, statusText: 'Forbidden' });
    expect(failed).toBe(true);

    let roles: IRoleOption[] = [];
    service.getRoles().subscribe(list => (roles = list));
    http.expectOne('/api/v3/roles').flush([{ id: 'vip', label: 'VIP' }]);
    expect(roles).toEqual([{ id: 'vip', label: 'VIP' }]);
  });
});
