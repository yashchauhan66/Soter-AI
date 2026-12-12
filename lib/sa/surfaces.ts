import type { Status } from '@/components/sa/primitives';

export interface Surface {
  name: string;
  status: Status;
  does: string;
  gap: string;
  href: string;
}

export const SURFACES: Surface[] = [
  { name: 'API', status: 'Stable', does: 'Checks prompts, replies and retrieved text from your server.', gap: 'Needs an API key.', href: '/docs/quickstart' },
  { name: 'Audit evidence', status: 'Stable', does: 'Redacted logs and signed exports.', gap: 'Retention depends on the plan.', href: '/trust' },
  { name: 'IDE Guard', status: 'Beta', does: 'Finds secrets and personal data before they reach an AI assistant in VS Code and Open VSX editors.', gap: 'Runtime coverage verified primarily on VS Code.', href: '/extensions/ide' },
  { name: 'Browser Guard', status: 'Beta', does: 'Visibility and control for AI use in Microsoft Edge.', gap: 'Available and tested on Microsoft Edge only.', href: '/extensions/browser' },
  { name: 'n8n, Make, Zapier', status: 'Beta', does: 'Guard steps inside automation workflows.', gap: 'Interfaces may change.', href: '/integrations' },
  { name: 'MCP and agent guard', status: 'Labs', does: 'Risk review for tool calls before sensitive actions.', gap: 'Experimental. Do not rely on it in production.', href: '/mcp-security' },
];

export const STATUS_MEANING: Array<{ status: Status; meaning: string }> = [
  { status: 'Stable', meaning: 'Shipped and supported. It still does not give complete protection.' },
  { status: 'Beta', meaning: 'Works today, may change, and has had limited testing. Expect pilot-level support.' },
  { status: 'Labs', meaning: 'Experimental. Do not rely on it in production.' },
];
