import React from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { FtaVedtak } from '../../queryhooks/useFtaVedtak'
import { ArbeidssokerperiodeResponse } from '../../queryhooks/useFlexArbeidssokerperioder'

import { EndreFriskmeldtPeriode } from './EndreFriskmeldtPeriode'

const fnr = '11111111111'
const vedtak: FtaVedtak = {
    id: 'vedtak1',
    vedtakUuid: 'ekstern-vedtaks-id',
    fnr,
    fom: '2026-03-01',
    tom: '2026-03-31',
    opprettet: '2026-02-01T10:00:00Z',
    behandletStatus: 'BEHANDLET',
}
const periode: ArbeidssokerperiodeResponse = {
    id: 'periode1',
    fnr,
    vedtaksperiodeId: vedtak.id,
    vedtaksperiodeFom: vedtak.fom,
    vedtaksperiodeTom: vedtak.tom,
    opprettet: vedtak.opprettet,
}

function visSkjema(perioder = [periode], valgtVedtak = vedtak) {
    const queryClient = new QueryClient()
    render(
        <QueryClientProvider client={queryClient}>
            <EndreFriskmeldtPeriode fnr={fnr} vedtak={valgtVedtak} perioder={perioder} />
        </QueryClientProvider>,
    )
    return queryClient
}

afterEach(() => {
    vi.unstubAllGlobals()
})

describe('EndreFriskmeldtPeriode', () => {
    it('lagrer samme periode i begge systemer med sekvensielle datoendringer per backend', async () => {
        const bruker = userEvent.setup()
        const fomSvar = Promise.withResolvers<Response>()
        const oppdater = vi.fn<typeof fetch>().mockImplementation(async (url) => {
            if (String(url).endsWith('endre-fom') || String(url).endsWith('oppdater-fom')) {
                return fomSvar.promise
            }
            return new Response(null, { status: 204 })
        })
        vi.stubGlobal('fetch', oppdater)
        const queryClient = visSkjema([
            { ...periode, id: 'annen-periode', vedtaksperiodeId: vedtak.vedtakUuid },
            periode,
        ])
        const invalider = vi.spyOn(queryClient, 'invalidateQueries')
        const lagre = screen.getByRole('button', { name: 'Oppdater' })
        expect(lagre).toBeDisabled()

        await bruker.clear(screen.getByRole('textbox', { name: 'Fra og med' }))
        await bruker.type(screen.getByRole('textbox', { name: 'Fra og med' }), '02.03.2026')
        await bruker.clear(screen.getByRole('textbox', { name: 'Til og med' }))
        await bruker.type(screen.getByRole('textbox', { name: 'Til og med' }), '30.03.2026')
        await bruker.click(lagre)

        await waitFor(() => expect(oppdater).toHaveBeenCalledTimes(2))
        expect(oppdater.mock.calls.map(([url]) => url)).toEqual([
            '/api/sykepengesoknad-backend/api/v1/flex/fta-vedtak/endre-fom',
            '/api/flex-arbeidssokerregister-oppdatering/api/v1/flex/arbeidssokerperioder/oppdater-fom',
        ])
        expect(screen.getByRole('textbox', { name: 'Fra og med' })).toBeDisabled()
        expect(lagre).toBeDisabled()
        expect(invalider).not.toHaveBeenCalled()
        expect(screen.queryByText('Datoene er oppdatert.')).not.toBeInTheDocument()

        await act(async () => fomSvar.resolve(new Response(null, { status: 204 })))
        expect(await screen.findByText('Datoene er oppdatert.')).toBeInTheDocument()
        expect(oppdater.mock.calls.map(([url, valg]) => [url, valg?.method, JSON.parse(String(valg?.body))])).toEqual([
            [
                '/api/sykepengesoknad-backend/api/v1/flex/fta-vedtak/endre-fom',
                'POST',
                { id: vedtak.id, dato: '2026-03-02' },
            ],
            [
                '/api/flex-arbeidssokerregister-oppdatering/api/v1/flex/arbeidssokerperioder/oppdater-fom',
                'PUT',
                { id: periode.id, vedtaksperiodeFom: '2026-03-02' },
            ],
            [
                '/api/sykepengesoknad-backend/api/v1/flex/fta-vedtak/endre-tom',
                'POST',
                { id: vedtak.id, dato: '2026-03-30' },
            ],
            [
                '/api/flex-arbeidssokerregister-oppdatering/api/v1/flex/arbeidssokerperioder/oppdater-tom',
                'PUT',
                { id: periode.id, vedtaksperiodeTom: '2026-03-30' },
            ],
        ])
        expect(invalider.mock.calls).toEqual([
            [{ queryKey: ['fta-vedtak-for-person', fnr] }],
            [{ queryKey: ['ubehandlede-fta-vedtak'] }],
            [{ queryKey: ['arbeidssokerperioder', fnr] }],
        ])
    })

    it.each(['BEHANDLET', 'OVERLAPP'])(
        'kan rette ulike datoer i systemene for %s uten å endre feltene først',
        async (behandletStatus) => {
            const bruker = userEvent.setup()
            const oppdater = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 204 }))
            vi.stubGlobal('fetch', oppdater)
            visSkjema([{ ...periode, vedtaksperiodeFom: '2026-02-28' }], { ...vedtak, behandletStatus })

            expect(screen.getByText(/Datoene er ulike i systemene/)).toBeInTheDocument()
            await bruker.click(screen.getByRole('button', { name: 'Oppdater' }))

            expect(await screen.findByText('Datoene er oppdatert.')).toBeInTheDocument()
            expect(oppdater).toHaveBeenCalledTimes(4)
            expect(oppdater.mock.calls.map(([, valg]) => JSON.parse(String(valg?.body)))).toEqual([
                { id: vedtak.id, dato: vedtak.fom },
                { id: periode.id, vedtaksperiodeFom: vedtak.fom },
                { id: vedtak.id, dato: vedtak.tom },
                { id: periode.id, vedtaksperiodeTom: vedtak.tom },
            ])

            await bruker.click(screen.getByRole('button', { name: 'Lukk' }))
            expect(screen.queryByText('Datoene er oppdatert.')).not.toBeInTheDocument()

            await bruker.click(screen.getByRole('button', { name: 'Oppdater' }))
            expect(await screen.findByText('Datoene er oppdatert.')).toBeInTheDocument()

            await bruker.clear(screen.getByRole('textbox', { name: 'Fra og med' }))
            expect(screen.queryByText('Datoene er oppdatert.')).not.toBeInTheDocument()
        },
    )

    it('oppdaterer bare vedtaket ved OVERLAPP uten tilknyttet arbeidssøkerperiode', async () => {
        const bruker = userEvent.setup()
        const oppdater = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 204 }))
        vi.stubGlobal('fetch', oppdater)
        visSkjema([{ ...periode, vedtaksperiodeId: 'annet-vedtak' }], { ...vedtak, behandletStatus: 'OVERLAPP' })
        const fom = screen.getByRole('textbox', { name: 'Fra og med' })
        const lagre = screen.getByRole('button', { name: 'Oppdater' })

        expect(fom).toBeEnabled()
        expect(lagre).toBeDisabled()
        await bruker.clear(fom)
        await bruker.type(fom, '02.03.2026')
        await bruker.click(lagre)

        expect(await screen.findByText('Datoene er oppdatert.')).toBeInTheDocument()
        expect(oppdater.mock.calls.map(([url, valg]) => [url, JSON.parse(String(valg?.body))])).toEqual([
            ['/api/sykepengesoknad-backend/api/v1/flex/fta-vedtak/endre-fom', { id: vedtak.id, dato: '2026-03-02' }],
            ['/api/sykepengesoknad-backend/api/v1/flex/fta-vedtak/endre-tom', { id: vedtak.id, dato: vedtak.tom }],
        ])
    })

    it('viser delvis feil først når begge systemene er ferdige, og lar brukeren prøve igjen', async () => {
        const bruker = userEvent.setup()
        const sisteSvar = Promise.withResolvers<Response>()
        const oppdater = vi.fn<typeof fetch>().mockImplementation(async (url) => {
            if (String(url).endsWith('endre-tom')) {
                return new Response(null, { status: 500 })
            }
            if (String(url).endsWith('oppdater-tom')) {
                return sisteSvar.promise
            }
            return new Response(null, { status: 204 })
        })
        vi.stubGlobal('fetch', oppdater)
        const queryClient = visSkjema()
        const invalider = vi.spyOn(queryClient, 'invalidateQueries')
        await bruker.clear(screen.getByRole('textbox', { name: 'Fra og med' }))
        await bruker.type(screen.getByRole('textbox', { name: 'Fra og med' }), '02.03.2026')
        await bruker.click(screen.getByRole('button', { name: 'Oppdater' }))

        await waitFor(() => expect(oppdater).toHaveBeenCalledTimes(4))
        expect(screen.queryByText(/Kunne ikke oppdatere alle fire datoene/)).not.toBeInTheDocument()
        expect(invalider).not.toHaveBeenCalled()

        await act(async () => sisteSvar.resolve(new Response(null, { status: 204 })))
        expect(await screen.findByText(/Datoene kan være delvis oppdatert/)).toBeInTheDocument()
        expect(screen.queryByText('Datoene er oppdatert.')).not.toBeInTheDocument()
        expect(invalider).toHaveBeenCalledTimes(3)
        expect(screen.getByRole('textbox', { name: 'Fra og med' })).toHaveValue('02.03.2026')

        oppdater.mockResolvedValue(new Response(null, { status: 204 }))
        await bruker.click(screen.getByRole('button', { name: 'Oppdater' }))
        expect(await screen.findByText('Datoene er oppdatert.')).toBeInTheDocument()
        expect(oppdater).toHaveBeenCalledTimes(8)
        expect(screen.queryByText(/Datoene kan være delvis oppdatert/)).not.toBeInTheDocument()
    })

    it('avviser ugyldige og tomme datoer og omvendt rekkefølge, men tillater samme dag', async () => {
        const bruker = userEvent.setup()
        visSkjema()
        const fom = screen.getByRole('textbox', { name: 'Fra og med' })
        const tom = screen.getByRole('textbox', { name: 'Til og med' })
        const lagre = screen.getByRole('button', { name: 'Oppdater' })

        await bruker.clear(fom)
        expect(lagre).toBeDisabled()
        await bruker.type(fom, 'ugyldig')
        expect(lagre).toBeDisabled()
        await bruker.clear(fom)
        await bruker.type(fom, '01.04.2026')
        expect(screen.getByText('Til og med må være lik eller etter fra og med')).toBeInTheDocument()
        expect(lagre).toBeDisabled()
        await bruker.clear(fom)
        await bruker.type(fom, '31.03.2026')
        expect(lagre).toBeEnabled()
        await bruker.clear(tom)
        expect(lagre).toBeDisabled()
    })

    it.each([
        { navn: 'manglende periode', perioder: [], valgtVedtak: vedtak },
        {
            navn: 'flere tilknyttede perioder ved OVERLAPP',
            perioder: [periode, { ...periode, id: 'periode2' }],
            valgtVedtak: { ...vedtak, behandletStatus: 'OVERLAPP' },
        },
        { navn: 'ubehandlet vedtak', perioder: [periode], valgtVedtak: { ...vedtak, behandletStatus: 'NY' } },
    ])('hindrer oppdatering ved $navn', ({ perioder, valgtVedtak }) => {
        visSkjema(perioder, valgtVedtak)

        expect(screen.getByRole('textbox', { name: 'Fra og med' })).toBeDisabled()
        expect(screen.getByRole('textbox', { name: 'Til og med' })).toBeDisabled()
        expect(screen.getByRole('button', { name: 'Oppdater' })).toBeDisabled()
    })
})
