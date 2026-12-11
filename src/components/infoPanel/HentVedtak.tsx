import { Alert, Button, Heading } from '@navikt/ds-react'
import React from 'react'
import useValgtFnr from '../../utils/useValgtFnr'
import { SoknadVariant } from './komponentTyper'
import { useVedtakForSoknad } from '../../queryhooks/useVedtakForSoknad'
import { VedtakOppsummering } from '../VedtakOppsummering'

export default function HentVedtak({ soknadType }: { soknadType: SoknadVariant }) {
    const { fnr } = useValgtFnr()
    const {
        data: vedtakListe,
        isFetching: henterVedtak,
        isError: vedtakFeil,
        refetch: hentVedtak,
    } = useVedtakForSoknad(fnr, soknadType.soknadId)

    return (
        <div className="space-y-3">
            <Button size="small" loading={henterVedtak} disabled={henterVedtak} onClick={() => hentVedtak()}>
                Hent vedtak
            </Button>

            {vedtakFeil && <Alert variant="error">Kunne ikke hente vedtak for søknaden</Alert>}

            {vedtakListe !== undefined && !vedtakFeil && vedtakListe.length === 0 && (
                <p className="text-sm text-gray-600">Ingen vedtak funnet for søknaden</p>
            )}

            {vedtakListe !== undefined && vedtakListe.length > 0 && (
                <ul className="space-y-4" aria-label="Vedtak for søknad">
                    {vedtakListe.map((vedtak, indeks) => (
                        <li key={vedtak.id} className="rounded border border-gray-200 p-3">
                            <Heading size="xsmall" level="3" spacing>
                                Vedtak {indeks + 1}
                            </Heading>
                            <VedtakOppsummering vedtak={vedtak} />
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}
