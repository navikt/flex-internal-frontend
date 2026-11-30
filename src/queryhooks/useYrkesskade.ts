import { useQuery, UseQueryResult } from '@tanstack/react-query'

import { fetchJsonMedRequestId } from '../utils/fetch'

export function useYrkesskade(
    fnr: string | undefined,
    enabled = true,
): UseQueryResult<YrkesskadeResponse | null, Error> {
    return useQuery<YrkesskadeResponse | null, Error>({
        queryKey: ['yrkesskade', fnr],
        enabled: enabled,
        queryFn: () => {
            if (fnr === undefined) {
                return null
            }
            return fetchJsonMedRequestId('/api/sykepengesoknad-backend/api/v1/flex/yrkesskade', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ fnr: fnr }),
            })
        },
    })
}

export interface YrkesskadeResponse {
    saker: YrkesskadeSak[]
}

export interface YrkesskadeSak {
    kommunenr: string
    saksblokk: string
    saksnr: number
    sakstype: string
    mottattdato: string
    resultat: string
    resultattekst: string
    vedtaksdato: string | null
    skadeart: string
    diagnose: string
    skadedato: string | null
    kildetabell: string
    saksreferanse: string
}
