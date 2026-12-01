import { createElement } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { beregnUkerMellomDatoer, FtaVedtakComp, Soknader } from '../../pages/friskmeldt'
import { FtaVedtak } from '../../queryhooks/useFtaVedtak'
import { Soknad } from '../../queryhooks/useSoknader'

afterEach(() => {
    vi.unstubAllGlobals()
})

describe('friskmeldt', () => {
    describe('Vedtak', () => {
        it.each(['Sett til NY og rebehandle', 'Ignorer arbeidssøkerregister'])(
            'lukker suksessmeldingen når handlingen "%s" starter',
            async (handling) => {
                const bruker = userEvent.setup()
                const fnr = '11111111111'
                const queryClient = new QueryClient({
                    defaultOptions: { queries: { enabled: false, staleTime: Infinity } },
                })
                queryClient.setQueryData(
                    ['fta-vedtak-for-person', fnr],
                    [
                        {
                            id: 'vedtak1',
                            fnr,
                            vedtakUuid: 'ekstern-id',
                            fom: '2026-03-01',
                            tom: '2026-03-31',
                            opprettet: '2026-02-01T10:00:00Z',
                            behandletStatus: 'BEHANDLET',
                        },
                    ],
                )
                queryClient.setQueryData(['arbeidssokerperioder', fnr], {
                    arbeidssokerperioder: [
                        {
                            id: 'periode1',
                            fnr,
                            vedtaksperiodeId: 'vedtak1',
                            vedtaksperiodeFom: '2026-02-28',
                            vedtaksperiodeTom: '2026-03-31',
                            opprettet: '2026-02-01T10:00:00Z',
                        },
                    ],
                })
                const handlingssvar = Promise.withResolvers<Response>()
                const oppdater = vi.fn<typeof fetch>().mockImplementation(async (url) => {
                    if (String(url).endsWith('endre-status') || String(url).endsWith('ignorer-arbs')) {
                        return handlingssvar.promise
                    }
                    return new Response(null, { status: 204 })
                })
                vi.stubGlobal('fetch', oppdater)
                render(
                    createElement(QueryClientProvider, { client: queryClient }, createElement(FtaVedtakComp, { fnr })),
                )

                await bruker.click(screen.getByRole('button', { name: 'Oppdater' }))
                expect(await screen.findByText('Datoene er oppdatert.')).toBeVisible()

                await bruker.click(screen.getByRole('button', { name: handling }))
                await waitFor(() => expect(screen.queryByText('Datoene er oppdatert.')).not.toBeInTheDocument())
                await act(async () => handlingssvar.resolve(Response.json({})))
                expect(screen.queryByText('Datoene er oppdatert.')).not.toBeInTheDocument()
            },
        )

        it('viser handlingene uten utvidelse og felles datoskjema under vedtakene', () => {
            const fnr = '11111111111'
            const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } })
            const vedtak: FtaVedtak[] = ['BEHANDLET', 'OVERLAPP', 'INGEN_ARBEIDSSOKERPERIODE'].map(
                (behandletStatus, indeks) => ({
                    id: `vedtak${indeks}`,
                    fnr,
                    vedtakUuid: `ekstern-id${indeks}`,
                    fom: '2026-03-01',
                    tom: '2026-03-31',
                    opprettet: '2026-02-01T10:00:00Z',
                    behandletStatus,
                    ignorerArbeidssokerregister: indeks === 2,
                }),
            )
            queryClient.setQueryData(['fta-vedtak-for-person', fnr], vedtak)
            queryClient.setQueryData(['arbeidssokerperioder', fnr], {
                arbeidssokerperioder: [
                    {
                        id: 'periode1',
                        fnr,
                        vedtaksperiodeId: 'vedtak0',
                        vedtaksperiodeFom: '2026-03-01',
                        vedtaksperiodeTom: '2026-03-31',
                        opprettet: '2026-02-01T10:00:00Z',
                    },
                ],
            })

            render(createElement(QueryClientProvider, { client: queryClient }, createElement(FtaVedtakComp, { fnr })))

            const behandletRad = screen.getByRole('cell', { name: 'vedtak0' }).closest('tr')!
            expect(within(behandletRad).getByRole('button', { name: 'Sett til NY og rebehandle' })).toBeVisible()
            expect(within(behandletRad).getByRole('button', { name: 'Ignorer arbeidssøkerregister' })).toBeVisible()
            const overlappRad = screen.getByRole('cell', { name: 'vedtak1' }).closest('tr')!
            expect(within(overlappRad).getByRole('button', { name: 'Marker ok' })).toBeVisible()
            expect(within(overlappRad).getByRole('button', { name: 'Rebehandle' })).toBeVisible()
            const ignorertRad = screen.getByRole('cell', { name: 'vedtak2' }).closest('tr')!
            expect(within(ignorertRad).queryByRole('button', { name: 'Ignorer arbeidssøkerregister' })).toBeNull()
            expect(within(ignorertRad).getByRole('button', { name: 'Rebehandle' })).toBeVisible()

            const skjema = screen.getByRole('region', { name: 'Endre periode for vedtak vedtak0' })
            expect(within(skjema).getByRole('textbox', { name: 'Fra og med' })).toBeVisible()
            expect(within(skjema).getByRole('textbox', { name: 'Til og med' })).toBeVisible()
            expect(within(skjema).getByRole('button', { name: 'Oppdater' })).toBeVisible()
            expect(
                screen.getByRole('table').compareDocumentPosition(skjema) & Node.DOCUMENT_POSITION_FOLLOWING,
            ).toBeTruthy()
            expect(screen.queryByRole('textbox', { name: 'Endre fom' })).toBeNull()
            expect(screen.queryByRole('textbox', { name: 'Endre tom' })).toBeNull()
        })
    })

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
