import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { TranslateService } from '@ngx-translate/core';
import { Subject, of } from 'rxjs';
import { BuilderService } from '@core/service/builder.service';
import { ContentService } from '@core/service/content.service';
import { NodeService } from '@core/service/node.service';
import { UtilitiesService } from '@core/service/utilities.service';
import { EditBuilderComponent } from './edit-builder.component';
import { parseBuilderConfig, readBuilderSnapshot } from './builder-config.util';
import { environment } from 'src/environments/environment';

const config = () => ({
  menu: [
    {
      label: 'Parent',
      icon: { svg: 'menu', color: 'primary' },
      params: { reqRoles: ['editor'], extra: true },
      child: [{ label: 'Child', href: '/builder' }],
    },
  ],
  tour: { enable: false, delay: 123, steps: [] },
  unknown: { preserved: [1, 2, 3] },
});
const node = (langcode = 'en') => ({ uuid: `builder-${langcode}`, langcode });
const resource = (langcode = 'en', alias = '/core/builder') => ({
  id: node(langcode).uuid,
  type: 'node--json',
  attributes: {
    langcode,
    path: { alias },
    body: { value: JSON.stringify(config()), format: 'json', processed: '' },
  },
});

describe('Builder menu editor', () => {
  let query: Subject<Params>;
  let reads: { api: string; language?: string; response: Subject<unknown> }[];
  let writes: Subject<unknown>[];
  let fetch: ReturnType<typeof vi.fn>;
  let update: ReturnType<typeof vi.fn>;
  let publish: ReturnType<typeof vi.fn>;
  let confirm: Subject<boolean>;
  let navigate: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    query = new Subject();
    reads = [];
    writes = [];
    confirm = new Subject();
    navigate = vi.fn();
    publish = vi.fn();
    fetch = vi.fn((api: string, _params: unknown, language?: string) => {
      const response = new Subject<unknown>();
      reads.push({ api, language, response });
      return response;
    });
    update = vi.fn(() => {
      const response = new Subject<unknown>();
      writes.push(response);
      return response;
    });
    TestBed.configureTestingModule({
      providers: [
        { provide: ActivatedRoute, useValue: { queryParams: query } },
        { provide: Router, useValue: { navigate } },
        {
          provide: NodeService,
          useValue: { fetch, pageUrl: '/builder', getLang: () => ({ langCode: 'zh-hans' }) },
        },
        { provide: BuilderService, useValue: { updateAttributes: update } },
        { provide: ContentService, useValue: { updateBuilderConfig: publish } },
        { provide: UtilitiesService, useValue: { openSnackbar: vi.fn() } },
        {
          provide: TranslateService,
          useValue: { instant: (key: string) => key, stream: () => of({}) },
        },
        { provide: MatDialog, useValue: { open: () => ({ afterClosed: () => confirm }) } },
      ],
    }).overrideComponent(EditBuilderComponent, { set: { template: '', imports: [] } });
  });
  afterEach(() => TestBed.resetTestingModule());

  async function create() {
    const fixture = TestBed.createComponent(EditBuilderComponent);
    await fixture.whenStable();
    return fixture.componentInstance;
  }
  function resolveList(index = 0) {
    reads[index].response.next({
      data: [resource('en'), resource('zh-hans'), resource('en', '/core/base')],
    });
    reads[index].response.complete();
  }
  function resolveRead(index = 1, langcode = 'en') {
    reads[index].response.next({ data: resource(langcode) });
    reads[index].response.complete();
  }
  async function ready() {
    const editor = await create();
    query.next({ langcode: 'en' });
    resolveList();
    resolveRead();
    return editor;
  }

  it('resolves only the requested alias, UUID and language before reading the editable body', async () => {
    const editor = await create();
    query.next({ uuid: 'builder-en', langcode: 'en' });
    resolveList();
    expect(reads[1]).toMatchObject({ api: '/api/v1/node/json/builder-en', language: 'en' });
    resolveRead();
    expect(editor.config()).toEqual(config());
    expect(editor.dirty()).toBe(false);
    query.next({ uuid: 'other-node', langcode: 'en' });
    resolveList(2);
    expect(editor.error()).toContain('LOAD_FAIL');
    expect(editor.node()).toBeNull();
    expect(reads).toHaveLength(3);
    expect(editor.canSave()).toBe(false);
  });

  it.each([
    ['zh-hans', 'zh-hans', ''], ['zh-hans', 'en', 'en'],
    ['en', 'en', ''], ['en', 'zh-hans', 'zh-hans'],
  ])('reads content %s/%s with the configured API language', async (defaultLang, langcode, language) => {
    const languages = environment.langs;
    try {
      environment.langs = languages?.map(lang => ({
        ...lang, default: lang.langCode === defaultLang,
      }));
      const editor = await create();
      query.next({ langcode });
      resolveList();
      expect(reads[1]).toMatchObject({ api: `/api/v1/node/json/builder-${langcode}`, language });
      resolveRead(1, langcode);
      expect(editor.node()).toEqual(node(langcode));
      expect(editor.config()).toEqual(config());
      expect(editor.error()).toBe('');
    } finally {
      environment.langs = languages;
    }
  });

  it('rejects fallback pages, mismatched nodes and invalid recursive menus', () => {
    expect(() => readBuilderSnapshot({}, node())).toThrow();
    expect(() => readBuilderSnapshot({ data: resource('en', '/core/base') }, node())).toThrow();
    expect(() => readBuilderSnapshot({ data: resource('zh-hans') }, node())).toThrow();
    for (const menu of [
      null,
      [{}],
      [{ label: 'Bad', child: {} }],
      [{ label: 'Bad', params: { reqRoles: [123] } }],
    ]) {
      expect(() => parseBuilderConfig(JSON.stringify({ menu }))).toThrow();
    }
  });

  it('retains other fields and text format, keeps failed drafts and publishes only confirmed saves', async () => {
    const editor = await ready();
    editor.changeMenu([{ label: 'Replacement', child: [] }]);
    editor.save();
    const body = update.mock.calls[0][2].body;
    expect(body.format).toBe('json');
    expect(JSON.parse(body.value)).toEqual({
      ...config(),
      menu: [{ label: 'Replacement', child: [] }],
    });
    expect(body.processed).toBeUndefined();
    expect(update.mock.calls[0][0]).toEqual(node());
    writes[0].next(false);
    expect(editor.dirty()).toBe(true);
    expect(editor.canSave()).toBe(true);
    expect(publish).not.toHaveBeenCalled();
    editor.save();
    const saved = resource();
    saved.attributes.body.value = body.value;
    writes[1].next({ data: saved });
    writes[1].complete();
    expect(publish).toHaveBeenCalledWith(JSON.parse(body.value), 'en');
    expect(editor.dirty()).toBe(false);
    expect(editor.canSave()).toBe(false);
  });

  it('keeps invalid JSON separate and applies valid JSON with exact deletions', async () => {
    const editor = await ready();
    const previous = editor.config();
    editor.jsonDraft.set('{');
    editor.applyJson();
    expect(editor.config()).toBe(previous);
    expect(editor.jsonError()).toContain('JSON_INVALID');
    expect(editor.hasUnsavedChanges()).toBe(true);
    expect(editor.canSave()).toBe(false);
    editor.jsonDraft.set(JSON.stringify({ ...config(), menu: [] }));
    editor.applyJson();
    expect(editor.config()?.menu).toEqual([]);
    expect(editor.canSave()).toBe(true);
  });

  it('cancels obsolete reads and allows an explicit retry after a language read failure', async () => {
    const editor = await create();
    query.next({ langcode: 'en' });
    resolveList();
    query.next({ langcode: 'zh-hans' });
    resolveList(2);
    resolveRead(1);
    expect(editor.config()).toBeNull();
    expect(editor.loading()).toBe(true);
    reads[3].response.error(new Error('Denied'));
    expect(editor.loading()).toBe(false);
    expect(editor.canSave()).toBe(false);
    editor.reload();
    resolveList(4);
    resolveRead(5, 'zh-hans');
    expect(editor.node()).toEqual(node('zh-hans'));
    expect(editor.error()).toBe('');
  });

  it('requires draft disposal confirmation for refresh and content-language changes', async () => {
    const editor = await ready();
    editor.changeMenu([]);
    editor.switchLang('zh-hans');
    confirm.next(false);
    expect(navigate).not.toHaveBeenCalled();
    expect(editor.dirty()).toBe(true);
    confirm.complete();
    confirm = new Subject();
    editor.switchLang('zh-hans');
    confirm.next(true);
    expect(navigate).toHaveBeenCalledWith(
      [],
      expect.objectContaining({ queryParams: { langcode: 'zh-hans' } })
    );
    confirm.complete();
    confirm = new Subject();
    editor.reload();
    expect(reads).toHaveLength(2);
    confirm.next(true);
    expect(reads).toHaveLength(3);
  });

  it('reads later collection pages instead of assuming all configs fit on the first page', async () => {
    const editor = await create();
    query.next({ langcode: 'en' });
    reads[0].response.next({ data: [], links: { next: { href: 'next' } } });
    reads[0].response.complete();
    expect(fetch.mock.calls[1][1]).toMatchObject({ 'page[offset]': 50 });
    resolveList(1);
    resolveRead(2);
    expect(editor.config()).toEqual(config());
  });
});
