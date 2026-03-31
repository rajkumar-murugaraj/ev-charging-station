import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { vehiclesApi } from '../api/vehicles';
import { VehicleRequest } from '../types/vehicle';

export function useMyVehicles() {
  return useQuery({
    queryKey: ['vehicles'],
    queryFn: () => vehiclesApi.getAll().then(r => r.data),
  });
}

export function useCreateVehicle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: VehicleRequest) => vehiclesApi.create(data).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['vehicles'] }); },
  });
}

export function useUpdateVehicle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: VehicleRequest }) => vehiclesApi.update(id, data).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['vehicles'] }); },
  });
}

export function useDeleteVehicle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => vehiclesApi.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['vehicles'] }); },
  });
}
