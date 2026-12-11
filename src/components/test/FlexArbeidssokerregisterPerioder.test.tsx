import React from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { FlexInternalResponse } from '../../queryhooks/useFlexArbeidssokerperioder'

import ArbeidssokerperioderTable from '../FlexArbeidssokerregisterPerioder'

describe('ArbeidssokerperioderTable', () => {
    it('viser og sammenligner arbeidssøkerregisterperiode-ID fra responsen', async () => {
        const bruker = userEvent.setup()
        const fnr = '11111111111'
        const data: FlexInternalResponse = {
            arbeidssokerperioder: [
                {
                    id: 'periode1',
                    fnr,
                    vedtaksperiodeId: 'vedtak1',
                    vedtaksperiodeFom: '2024-06-01',
                    vedtaksperiodeTom: '2024-06-30',
                    opprettet: '2024-06-10T12:00:00.000Z',
                    arbeidssokerregisterperiodeId: 'registerperiode1',
                },
            ],
        }
        const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } })
        queryClient.setQueryData(['arbeidssokerperioder', fnr], data)

        render(
            <QueryClientProvider client={queryClient}>
                <ArbeidssokerperioderTable fnr={fnr} />
            </QueryClientProvider>,
        )

        expect(screen.getByRole('cell', { name: 'registerperiode1' })).toBeInTheDocument()

        await bruker.click(screen.getByRole('button', { name: 'Vis' }))
        expect(screen.queryByRole('textbox', { name: 'Endre Vedtaksperiode fra' })).not.toBeInTheDocument()
        expect(screen.queryByRole('textbox', { name: 'Endre Vedtaksperiode til' })).not.toBeInTheDocument()
        const felt = screen.getByRole('textbox', { name: 'Endre Arbeidssøkerperiode ID' })
        await bruker.type(felt, 'registerperiode1')

        expect(screen.queryByRole('button', { name: 'Lagre ny Arbeidssøkerperiode ID' })).not.toBeInTheDocument()

        await bruker.clear(felt)
        await bruker.type(felt, 'registerperiode2')

        expect(screen.getByRole('button', { name: 'Lagre ny Arbeidssøkerperiode ID' })).toBeInTheDocument()
    })
})
