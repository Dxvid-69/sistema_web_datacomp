import { publicClient } from '@/shared/api';
import { components } from '@/shared/api/generated/schema';

export type PickupLocation = components['schemas']['CreatePickupLocationDto'] & { id?: string | number };
export type ShalomAgency = components['schemas']['CreateShalomAgencyDto'] & { id?: string | number };

export const destinationsApi = {
  async listPickupLocations(): Promise<PickupLocation[]> {
    const res = await publicClient.get<PickupLocation[]>('/destinations/pickup-locations');
    return res.data;
  },

  async listShalomAgencies(): Promise<ShalomAgency[]> {
    const res = await publicClient.get<ShalomAgency[]>('/destinations/shalom-agencies');
    return res.data;
  },
};

export const destinationsKeys = {
  all: ['destinations'] as const,
  pickupLocations: () => [...destinationsKeys.all, 'pickup-locations'] as const,
  shalomAgencies: () => [...destinationsKeys.all, 'shalom-agencies'] as const,
};
