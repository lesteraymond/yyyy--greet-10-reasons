declare module 'pptx2html' {
  export function convert(
    data: ArrayBuffer | Uint8Array,
    options?: {
      mode?: 'deck' | 'list';
      player?: boolean;
      title?: string;
      lang?: string;
      extraCss?: string;
    }
  ): {
    html: string;
    presentation: {
      width: number;
      height: number;
      slides: Array<{ index: number; number: number; hidden: boolean }>;
    };
    diagnostics: unknown[];
  };
}
