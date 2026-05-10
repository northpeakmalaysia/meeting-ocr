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

import type { ArtefactInput, MeetingHubPlugin, PluginResult } from '@swarmai/meeting-hub-sdk';

let workerPromise: Promise<unknown> | null = null;

export const ocrPlugin: MeetingHubPlugin = {
  manifest: {
    id: 'ocr',
    version: '1.0.0',
    description: 'Extract text from image artefacts (PNG / JPEG / WEBP / TIFF / BMP) via tesseract.js.',
    author: 'SwarmAI Meeting Hub built-in',
    handles: ['artefact-shared'],
    mimeTypes: ['image/png', 'image/jpeg', 'image/webp', 'image/tiff', 'image/bmp'],
    fileExtensions: ['.png', '.jpg', '.jpeg', '.webp', '.tiff', '.tif', '.bmp'],
    trusted: true,
    configSchema: {
      type: 'object',
      properties: {
        languages: {
          type: 'array',
          items: { type: 'string' },
          default: ['eng'],
          description: 'Tesseract language codes; e.g. eng, ind, jpn, chi_sim.',
        },
      },
    },
  },

  init(ctx) {
    ctx.logger.info('OCR plugin loaded; tesseract.js worker initialises lazily on first artefact', {
      languages: (ctx.config.languages as string[] | undefined) ?? ['eng'],
    });
  },

  async onArtefactShared(input: ArtefactInput): Promise<PluginResult> {
    const { fetchBytes, logger, label, config } = input;
    const languages = ((config.languages as string[] | undefined) ?? ['eng']).join('+');

    let Tesseract: typeof import('tesseract.js');
    try {
      Tesseract = await import('tesseract.js');
    } catch (err) {
      logger.error('tesseract.js import failed; install dependency', {
        error: err instanceof Error ? err.message : String(err),
      });
      return { warnings: ['tesseract.js not installed'] };
    }

    if (!workerPromise) {
      workerPromise = Tesseract.createWorker(languages);
    }
    const worker = (await workerPromise) as Awaited<ReturnType<typeof Tesseract.createWorker>>;

    const bytes = await fetchBytes();
    let result: Awaited<ReturnType<typeof worker.recognize>>;
    try {
      result = await worker.recognize(bytes);
    } catch (err) {
      return { warnings: [`OCR failed: ${err instanceof Error ? err.message : String(err)}`] };
    }

    const text = result.data.text.trim();
    if (text.length === 0) {
      return {
        warnings: [`No text recognised in "${label ?? 'image'}"`],
        summary: `OCR found no text in image "${label ?? 'untitled'}".`,
      };
    }

    return {
      extractedText: text,
      summary: `OCR extracted ${text.length} characters from image "${label ?? 'untitled'}".`,
    };
  },

  async shutdown() {
    if (workerPromise) {
      const worker = (await workerPromise) as { terminate: () => Promise<void> };
      await worker.terminate();
      workerPromise = null;
    }
  },
};
