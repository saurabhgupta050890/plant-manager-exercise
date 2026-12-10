/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_MOCK_API_MIN_DELAY_MS?: string;
  readonly VITE_MOCK_API_MAX_DELAY_MS?: string;
  readonly VITE_MOCK_API_ERROR_RATE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
