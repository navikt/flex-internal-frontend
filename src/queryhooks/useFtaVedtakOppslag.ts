import { useQuery } from '@tanstack/react-query'

import { fetchJsonMedRequestId } from '../utils/fetch'

interface FtaVedtakOppslagResponse {
    fnr: string
}

export function useFtaVedtakOppslag(id: string | undefined) {
    return useQuery({
        queryKey: ['fta-vedtak-oppslag', id],
        enabled: id !== undefined,
        retry: false,
        queryFn: ({ signal }) => {
            if (id === undefined) {
                return null
            }
            return fetchJsonMedRequestId<FtaVedtakOppslagResponse>(
                `/api/sykepengesoknad-backend/api/v1/flex/fta-vedtak/${id}`,
                { method: 'GET', credentials: 'include', signal },
            )
        },
    })
}
