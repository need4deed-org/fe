import axios from "axios";

import { useMutationQuery } from "./useMutationQuery";

export type CsvExportRequest<P extends object = Record<string, unknown>> = {
  apiPath: string;
  filename: string;
  params?: P;
};

const REVOKE_DELAY_MS = 1000;

async function readBlobError(error: unknown): Promise<never> {
  const data = axios.isAxiosError(error) ? error.response?.data : undefined;
  if (error && axios.isAxiosError(error) && error.response && data instanceof Blob) {
    try {
      error.response.data = JSON.parse(await data.text());
    } catch {
      error.response.data = undefined;
    }
  }
  throw error;
}

function saveFile(data: Blob, filename: string) {
  const url = URL.createObjectURL(data);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS);
}

export function useCsvExport<P extends object = Record<string, unknown>>() {
  return useMutationQuery<CsvExportRequest<P>, unknown>({
    mutationFn: async ({ apiPath, filename, params }) => {
      const { data } = await axios.get<Blob>(apiPath, { params, responseType: "blob" }).catch(readBlobError);
      saveFile(data, filename);
    },
    noToast: true,
  });
}
