import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { maintenanceApi } from '../api/maintenance';
import { MaintenanceTicketRequest, TicketStatus } from '../types/maintenance';

export function useStationTickets(stationId: number, page = 0) {
  return useQuery({
    queryKey: ['maintenance', stationId, page],
    queryFn: () => maintenanceApi.getByStation(stationId, page).then(r => r.data),
    enabled: !!stationId,
  });
}

export function useCreateTicket() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: MaintenanceTicketRequest) => maintenanceApi.create(data).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['maintenance'] }); },
  });
}

export function useUpdateTicketStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: TicketStatus }) => maintenanceApi.updateStatus(id, status).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['maintenance'] }); },
  });
}
