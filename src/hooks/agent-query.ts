import { apiPathAgent, cacheTTL } from "@/config/constants";
import axios from "axios";

export const agentQueryOptions = (id: number, lang: string) => ({
  queryKey: ["agent", String(id), lang],
  queryFn: async () => {
    try {
      const response = await axios.get(`${apiPathAgent}/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching agent with ID ${id}:`, error);
      throw error;
    }
  },
  staleTime: cacheTTL,
  enabled: !!id,
});
