import { createElement } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { beregnUkerMellomDatoer, Soknader } from '../../pages/friskmeldt'
import { Soknad } from '../../queryhooks/useSoknader'

describe('friskmeldt', () => {
    describe('Soknader', () => {
        it.each([
            { opprettetDato: '2026-01-01T14:52:34.123456', forventet: '2026-01-01 14:52:34' },
            { opprettetDato: undefined, forventet: '' },
        ])('viser opprettet-kolonnen med verdien "$forventet"', ({ opprettetDato, forventet }) => {
            const fnr = '11111111111'
            const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } })
            queryClient.setQueryData(['soknad', fnr], {
                sykepengesoknadListe: [
                    new Soknad({
                        id: 'soknad1',
                        soknadstype: 'FRISKMELDT_TIL_ARBEIDSFORMIDLING',
                        status: 'SENDT',
                        soknadPerioder: [],
                        opprettetDato,
                    }),
                ],
                klippetSykepengesoknadRecord: [],
            })

            render(createElement(QueryClientProvider, { client: queryClient }, createElement(Soknader, { fnr })))

            const kolonner = screen.getAllByRole('columnheader')
            const opprettetIndeks = kolonner.indexOf(screen.getByRole('columnheader', { name: 'Opprettet' }))
            const rad = screen.getByRole('cell', { name: 'soknad1' }).closest('tr')!
            expect(within(rad).getAllByRole('cell')[opprettetIndeks].textContent).toBe(forventet)
        })
    })

    describe('beregnUkerMellomDatoer', () => {
        it('returnerer undefined når en dato mangler', () => {
            expect(beregnUkerMellomDatoer(undefined, new Date('2026-04-04T00:00:00.000Z'))).toBeUndefined()
        })

        it('teller kalenderdager over sommertid riktig', () => {
            expect(
                beregnUkerMellomDatoer(new Date('2026-03-28T00:00:00.000Z'), new Date('2026-04-11T00:00:00.000Z')),
            ).toBe(2)
        })
    })
})
