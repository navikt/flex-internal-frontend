import { useMutation, useQueryClient } from '@tanstack/react-query'

import { fetchMedRequestId } from '../utils/fetch'

interface OppdaterPeriode {
    fnr: string
    vedtakId: string
    arbeidssokerperiodeId?: string
    fom: string
    tom: string
}

export function useOppdaterFriskmeldtPeriode() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ vedtakId, arbeidssokerperiodeId, fom, tom }: OppdaterPeriode) => {
            const oppdateringer: { url: string; metode: string; request: Record<string, string> }[][] = [
                [
                    {
                        url: '/api/sykepengesoknad-backend/api/v1/flex/fta-vedtak/endre-fom',
                        metode: 'POST',
                        request: { id: vedtakId, dato: fom },
                    },
                    {
                        url: '/api/sykepengesoknad-backend/api/v1/flex/fta-vedtak/endre-tom',
                        metode: 'POST',
                        request: { id: vedtakId, dato: tom },
                    },
                ],
            ]
            if (arbeidssokerperiodeId) {
                oppdateringer.push([
                    {
                        url: '/api/flex-arbeidssokerregister-oppdatering/api/v1/flex/arbeidssokerperioder/oppdater-fom',
                        metode: 'PUT',
                        request: { id: arbeidssokerperiodeId, vedtaksperiodeFom: fom },
                    },
                    {
                        url: '/api/flex-arbeidssokerregister-oppdatering/api/v1/flex/arbeidssokerperioder/oppdater-tom',
                        metode: 'PUT',
                        request: { id: arbeidssokerperiodeId, vedtaksperiodeTom: tom },
                    },
                ])
            }
            const resultater = await Promise.allSettled(
                oppdateringer.map(async (oppdateringerForBackend) => {
                    // Endepunktene lagrer hele raden, så datoene i samme backend må oppdateres sekvensielt.
                    for (const { url, metode, request } of oppdateringerForBackend) {
                        await fetchMedRequestId(url, {
                            method: metode,
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(request),
                        })
                    }
                }),
            )

            if (resultater.some((resultat) => resultat.status === 'rejected')) {
                throw new Error(
                    arbeidssokerperiodeId
                        ? 'Kunne ikke oppdatere alle fire datoene. Datoene kan være delvis oppdatert. ' +
                              'Prøv igjen for å lagre samme periode i begge systemene.'
                        : 'Kunne ikke oppdatere begge datoene. Datoene kan være delvis oppdatert. Prøv igjen.',
                )
            }
        },
        onSettled: async (_, __, { fnr, arbeidssokerperiodeId }) => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ['fta-vedtak-for-person', fnr] }),
                queryClient.invalidateQueries({ queryKey: ['ubehandlede-fta-vedtak'] }),
                ...(arbeidssokerperiodeId
                    ? [queryClient.invalidateQueries({ queryKey: ['arbeidssokerperioder', fnr] })]
                    : []),
            ])
        },
    })
}
