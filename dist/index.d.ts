/**
 * Built-in plugin — ocr.
 *
 * OCRs image artefacts using `tesseract.js`. Languages are configured
 * via `config.languages` (default `['eng']`); language packs download
 * on first use and cache locally.
 *
 * Dependency: `tesseract.js` (~30MB including default English pack).
 *
 * Off by default in v1's `hub-config.yaml` because of the install
 * footprint — operators who need it flip `enabled: true`.
 */
import type { MeetingHubPlugin } from '@swarmai/meeting-hub-sdk';
export declare const ocrPlugin: MeetingHubPlugin;
//# sourceMappingURL=index.d.ts.map