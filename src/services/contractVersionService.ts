import { apiClient as api } from '@/api';
import type {
  ContractVersionResponse,
  CreateContractVersionRequest,
} from '@/types/contractVersion';

export const contractVersionService = {
  async createContractVersion(
    operationId: string,
    data: CreateContractVersionRequest,
    _userId?: string,
    _userRole?: string,
    _userName?: string
  ): Promise<ContractVersionResponse> {
    const res = await api.post(`/contracts/${operationId}/versions`, data);
    return res.data;
  },

  async getContractVersions(
    operationId: string
  ): Promise<ContractVersionResponse[]> {
    const res = await api.get(`/contracts/${operationId}/versions`);
    console.log(res.data);
    return res.data;
  },

  async getContractVersionById(
    versionId: string
  ): Promise<ContractVersionResponse> {
    const res = await api.get(`/contracts/versions/${versionId}`);
    return res.data;
  },
};
