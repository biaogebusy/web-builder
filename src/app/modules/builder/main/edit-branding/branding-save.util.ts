import { Observable } from 'rxjs';
import { listConfigNodes } from '@modules/builder/service/config-node.util';
import type { IBranding } from '@core/interface/branding/IBranding';
import { NodeService } from '@core/service/node.service';

export const BRANDING_JSON_ENDPOINT = '/api/v1/node/json';

/** Fixed alias of the branding config node (node--json), same source as ContentService.loadBranding */
export const BRANDING_ALIAS = '/core/branding';

export interface IBrandingNode {
  uuid: string;
  langcode: string;
}

/** List all branding nodes by alias (one per language), shared by direct-entry resolution and the language switcher */
export function listBrandingNodes(nodeService: NodeService): Observable<IBrandingNode[]> {
  return listConfigNodes(nodeService, BRANDING_ALIAS);
}

/** Pick the branding node for the target language; fall back to the first when unmatched (single-language deployments have only one) */
export function pickBrandingNode(
  nodes: IBrandingNode[],
  langcode: string | undefined
): IBrandingNode | null {
  return nodes.find(node => node.langcode === langcode) ?? nodes[0] ?? null;
}

export function canSaveBranding(
  dirty: boolean,
  loading: boolean,
  saving: boolean,
  hasConfig: boolean
): boolean {
  return dirty && !loading && !saving && hasConfig;
}

/** Serialize one typed section while preserving the rest of the loaded branding. */
export function buildBrandingUpdateBody<Section extends 'header' | 'footer'>(
  branding: IBranding,
  section: Section,
  value: NonNullable<IBranding[NoInfer<Section>]>
): { body: string } {
  const updatedBranding =
    section === 'header' ? { ...branding, header: value } : { ...branding, footer: value };

  return { body: JSON.stringify(updatedBranding) };
}
