export interface ArchiveImportResult {
  manifestSha256: string;
  importedFiles: number;
  articleCount: number;
}

export function importArchiveBytes(
  archiveBytes: Buffer,
  repositoryRoot?: string,
): Promise<ArchiveImportResult>;

export function importArchiveFromUrl(options: {
  url: string;
  token?: string;
  repositoryRoot?: string;
  fetchImpl?: typeof fetch;
}): Promise<ArchiveImportResult>;
