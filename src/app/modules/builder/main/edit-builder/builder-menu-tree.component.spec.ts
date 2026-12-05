import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { TranslateService } from '@ngx-translate/core';
import { Subject } from 'rxjs';
import { IMainMenu } from '@core/interface/branding/IBranding';
import { BuilderMenuTreeComponent } from './builder-menu-tree.component';

describe('Builder menu deletion confirmation', () => {
  const selected: IMainMenu = {
    label: 'Parent',
    child: [{ label: 'Child', child: [{ label: 'Grandchild' }] }],
  };
  const sibling: IMainMenu = { label: 'Sibling' };
  let result: Subject<boolean | undefined>;
  let open: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    result = new Subject();
    open = vi.fn(() => ({ afterClosed: () => result }));
    TestBed.configureTestingModule({
      providers: [
        { provide: MatDialog, useValue: { open } },
        { provide: TranslateService, useValue: { instant: (key: string) => key } },
      ],
    }).overrideComponent(BuilderMenuTreeComponent, { set: { template: '', imports: [] } });
  });
  afterEach(() => TestBed.resetTestingModule());

  function create(items = [selected, sibling]) {
    const fixture = TestBed.createComponent(BuilderMenuTreeComponent);
    const itemsInput = vi.spyOn(fixture.componentInstance, 'items').mockReturnValue(items);
    const emit = vi.spyOn(fixture.componentInstance.itemsChange, 'emit');
    return { fixture, tree: fixture.componentInstance, itemsInput, emit };
  }

  it.each([false, undefined])('retains the menu and descendants when closed with %s', value => {
    const { tree, emit } = create();
    tree.remove(0);
    expect(open).toHaveBeenCalledOnce();
    expect(emit).not.toHaveBeenCalled();
    result.next(value);
    expect(emit).not.toHaveBeenCalled();
    expect(tree.items()[0]).toBe(selected);
  });

  it('removes the selected subtree only after confirmation', () => {
    const { tree, emit } = create();
    tree.remove(0);
    expect(emit).not.toHaveBeenCalled();
    result.next(true);
    expect(emit).toHaveBeenCalledExactlyOnceWith([sibling]);
    expect(selected.child?.[0].child?.[0].label).toBe('Grandchild');
  });

  it('keeps the selected identity when siblings move before confirmation', () => {
    const { itemsInput, tree, emit } = create();
    tree.remove(0);
    itemsInput.mockReturnValue([sibling, selected]);
    result.next(true);
    expect(emit).toHaveBeenCalledExactlyOnceWith([sibling]);
  });

  it('does not remove a replacement menu after the selected entry changes', () => {
    const { itemsInput, tree, emit } = create();
    tree.remove(0);
    itemsInput.mockReturnValue([{ label: 'Replacement' }, sibling]);
    result.next(true);
    expect(emit).not.toHaveBeenCalled();
  });

  it('does not emit after the recursive editor is destroyed', () => {
    const { fixture, tree, emit } = create();
    tree.remove(0);
    fixture.destroy();
    result.next(true);
    expect(emit).not.toHaveBeenCalled();
  });
});
