import { EMPTY, expand, map, Observable, reduce } from 'rxjs';
import { NodeService } from '@core/service/node.service';

/** Identity of one language-specific JSON configuration node. */
export interface ConfigNode {
  /** JSON:API resource identifier. */
  uuid: string;
  /** CMS content language. */
  langcode: string;
}

interface ConfigResource {
  id: string;
  attributes?: { langcode?: string; path?: { alias?: string } };
}

/** Lists configuration nodes without filtering Drupal's computed path field. */
export function listConfigNodes(nodeService: NodeService, alias: string): Observable<ConfigNode[]> {
  const params = {
    'fields[node--json]': 'langcode,path',
    'page[limit]': 50,
  };
  return nodeService.fetch('/api/v1/node/json', params).pipe(
    expand((res, index) =>
      res?.links?.next
        ? nodeService.fetch('/api/v1/node/json', {
            ...params,
            'page[offset]': (index + 1) * 50,
          })
        : EMPTY
    ),
    map(res =>
      (res?.data ?? [])
        .filter((row: ConfigResource) => row?.attributes?.path?.alias === alias)
        .map((row: ConfigResource) => ({ uuid: row.id, langcode: row.attributes?.langcode ?? '' }))
    ),
    reduce((nodes: ConfigNode[], page: ConfigNode[]) => [...nodes, ...page], [])
  );
}
