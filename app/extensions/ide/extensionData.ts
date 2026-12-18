export const EXTENSION_ID = 'soterai.soterai-ide-guard';
export const EXTENSION_VERSION = '1.3.6';
export const EXTENSION_SHA256 = '91757ff71db25af11b325285d2c4728363e301559245397b06892098211caa38';
export const EXTENSION_VSIX_FILENAME = `soterai.soterai-ide-guard-${EXTENSION_VERSION}@win32-x64.vsix`;
export const EXTENSION_VSIX_SIZE = '1.19 MB';
export const EXTENSION_RELEASED_DATE = 'Dec 18, 2026';
export const EXTENSION_PUBLISHER = 'soterai';
export const EXTENSION_LICENSE = 'Proprietary';
export const EXTENSION_DISPLAY_NAME = 'SoterAI IDE Guard - AI Security & Secret Protection';
export const EXTENSION_SEARCH_NAME = 'SoterAI IDE Guard';

export const VSCODE_MARKETPLACE_URL =
  'https://marketplace.visualstudio.com/items?itemName=soterai.soterai-ide-guard';
export const OPEN_VSX_URL = 'https://open-vsx.org/extension/soterai/soterai-ide-guard';
export const DIRECT_VSIX_URL = `https://open-vsx.org/api/soterai/soterai-ide-guard/win32-x64/${EXTENSION_VERSION}/file/soterai.soterai-ide-guard-${EXTENSION_VERSION}@win32-x64.vsix`;
export const VSIX_SHA256_URL = `https://open-vsx.org/api/soterai/soterai-ide-guard/win32-x64/${EXTENSION_VERSION}/file/soterai.soterai-ide-guard-${EXTENSION_VERSION}@win32-x64.sha256`;
// The source repository is private (proprietary). Nothing on the public site
// may link to it — see LICENSING.md. Issues come in through support instead.
export const ISSUE_URL = 'mailto:support@soterai.in?subject=IDE%20Guard%20issue';

export type EditorIconName = 'code' | 'cursor' | 'windsurf' | 'kiro' | 'antigravity' | 'vscodium';

export type EditorOption = {
  name: string;
  summary: string;
  icon: EditorIconName;
  deepLink: string;
  /**
   * Optional secondary protocol to try. Some editors rebrand their URL
   * protocol across versions (Windsurf -> Devin), and which one is registered
   * depends on the user's install/update history — so we fire both.
   */
  altDeepLink?: string;
  command: string;
  listingUrl: string;
  listingLabel: string;
  downloadUrl: string;
  status: 'runtime-verified' | 'registry-ready';
  statusDetail: string;
  evidenceFile?: string;
};

export const EDITOR_OPTIONS: EditorOption[] = [
  {
    name: 'Visual Studio Code',
    summary: "Microsoft's extensible code editor",
    icon: 'code',
    deepLink: `vscode:extension/${EXTENSION_ID}`,
    command: `code --install-extension ${EXTENSION_ID}`,
    listingUrl: VSCODE_MARKETPLACE_URL,
    listingLabel: 'VS Marketplace',
    downloadUrl: 'https://code.visualstudio.com/download',
    status: 'runtime-verified',
    statusDetail: `Packaged runtime verified on ${EXTENSION_VERSION}`,
    evidenceFile: 'artifacts/editor-runtime/code.json',
  },
  {
    name: 'Cursor',
    summary: 'AI-native software development',
    icon: 'cursor',
    deepLink: `cursor:extension/${EXTENSION_ID}`,
    altDeepLink: `cursor://extension/${EXTENSION_ID}`,
    command: `cursor --install-extension ${EXTENSION_ID}`,
    listingUrl: OPEN_VSX_URL,
    listingLabel: 'Open VSX',
    downloadUrl: 'https://cursor.com/download',
    status: 'runtime-verified',
    statusDetail: `Packaged runtime verified on ${EXTENSION_VERSION}`,
    evidenceFile: 'artifacts/editor-runtime/cursor.json',
  },
  {
    name: 'Windsurf',
    summary: 'Agentic development environment (now Devin)',
    icon: 'windsurf',
    deepLink: `windsurf:extension/${EXTENSION_ID}`,
    altDeepLink: `devin:extension/${EXTENSION_ID}`,
    command: `windsurf --install-extension ${EXTENSION_ID}`,
    listingUrl: OPEN_VSX_URL,
    listingLabel: 'Open VSX',
    downloadUrl: 'https://windsurf.com/download',
    status: 'runtime-verified',
    statusDetail: `Packaged runtime verified on ${EXTENSION_VERSION}`,
    evidenceFile: 'artifacts/editor-runtime/windsurf.json',
  },
  {
    name: 'Kiro',
    summary: 'Spec-driven agentic IDE',
    icon: 'kiro',
    deepLink: `kiro:extension/${EXTENSION_ID}`,
    command: `kiro --install-extension ${EXTENSION_ID}`,
    listingUrl: OPEN_VSX_URL,
    listingLabel: 'Open VSX',
    downloadUrl: 'https://kiro.dev/downloads',
    status: 'runtime-verified',
    statusDetail: `Packaged runtime verified on ${EXTENSION_VERSION}`,
    evidenceFile: 'artifacts/editor-runtime/kiro.json',
  },
  {
    name: 'Antigravity',
    summary: 'Agent-first development environment',
    icon: 'antigravity',
    deepLink: `antigravity:extension/${EXTENSION_ID}`,
    altDeepLink: `antigravity-ide:extension/${EXTENSION_ID}`,
    command: `antigravity --install-extension ${EXTENSION_ID}`,
    listingUrl: OPEN_VSX_URL,
    listingLabel: 'Open VSX',
    downloadUrl: 'https://antigravity.google/download',
    status: 'runtime-verified',
    statusDetail: `Packaged runtime verified on ${EXTENSION_VERSION}`,
    evidenceFile: 'artifacts/editor-runtime/antigravity.json',
  },
  {
    name: 'VSCodium',
    summary: 'Community-built, telemetry-free editor',
    icon: 'vscodium',
    deepLink: `vscodium:extension/${EXTENSION_ID}`,
    altDeepLink: `codium:extension/${EXTENSION_ID}`,
    command: `codium --install-extension ${EXTENSION_ID}`,
    listingUrl: OPEN_VSX_URL,
    listingLabel: 'Open VSX',
    downloadUrl: 'https://vscodium.com/#install',
    status: 'registry-ready',
    statusDetail: 'Published on Open VSX; local runtime verification pending',
  },
];
