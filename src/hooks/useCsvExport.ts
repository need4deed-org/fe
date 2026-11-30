import axios from "axios";

import { useMutationQuery } from "./useMutationQuery";

export type CsvExportRequest = {
  apiPath: string;
  filename: string;
  params?: Record<string, unknown>;
};

export function useCsvExport() {
  return useMutationQuery<CsvExportRequest, unknown>({
    mutationFn: async ({ apiPath, filename, params }) => {
      const { data } = await axios.get<Blob>(apiPath, { params, responseType: "blob" });
      const url = URL.createObjectURL(data);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(url);
    },
    noToast: true,
  });
}
