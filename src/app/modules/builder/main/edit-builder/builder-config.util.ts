import type { IBuilderConfig } from '@core/interface/IBuilder';
import type { ConfigNode } from '@modules/builder/service/config-node.util';

/** Fixed alias of the Builder configuration. */
export const BUILDER_CONFIG_ALIAS = '/core/builder';

/** Preserves site-specific configuration keys during visual editing. */
export type BuilderConfigDraft = IBuilderConfig & Record<string, unknown>;

/** Validates the editable tree without imposing the obsolete full Builder schema. */
export function parseBuilderConfig(json: string): BuilderConfigDraft {
  const config: unknown = JSON.parse(json);
  if (!isRecord(config) || !isMenu(config.menu)) throw new Error('Invalid Builder menu');
  return config as BuilderConfigDraft;
}

/** Reads the same authorized node that subsequent writes will target. */
export function readBuilderSnapshot(
  response: unknown,
  node: ConfigNode
): {
  config: BuilderConfigDraft;
  format?: string;
} {
  const data = isRecord(response) ? response.data : undefined;
  const attr = isRecord(data) ? data.attributes : undefined;
  if (
    !isRecord(data) ||
    data.type !== 'node--json' ||
    data.id !== node.uuid ||
    !isRecord(attr) ||
    attr.langcode !== node.langcode ||
    !isRecord(attr.path) ||
    attr.path.alias !== BUILDER_CONFIG_ALIAS
  ) {
    throw new Error('Builder node identity mismatch');
  }
  const body = attr.body;
  const value = typeof body === 'string' ? body : isRecord(body) ? body.value : undefined;
  if (typeof value !== 'string') throw new Error('Missing Builder body');
  return {
    config: parseBuilderConfig(value),
    ...(isRecord(body) && typeof body.format === 'string' ? { format: body.format } : {}),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isMenu(value: unknown): boolean {
  return (
    Array.isArray(value) &&
    value.every(
      item =>
        isRecord(item) &&
        typeof item.label === 'string' &&
        ['href', 'group', 'target', 'uuid', 'classes', 'fragment'].every(
          key => item[key] == null || typeof item[key] === 'string'
        ) &&
        ['expanded', 'dynamicMenu'].every(
          key => item[key] == null || typeof item[key] === 'boolean'
        ) &&
        (item.icon == null ||
          (isRecord(item.icon) &&
            (item.icon.svg == null || typeof item.icon.svg === 'string') &&
            (item.icon.name == null || typeof item.icon.name === 'string'))) &&
        (item.params == null ||
          (isRecord(item.params) &&
            (item.params.reqRoles == null ||
              (Array.isArray(item.params.reqRoles) &&
                item.params.reqRoles.every(role => typeof role === 'string'))))) &&
        (item.child == null || isMenu(item.child))
    )
  );
}
