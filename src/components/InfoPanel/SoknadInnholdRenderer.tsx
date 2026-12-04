import React, { useState } from 'react'
import { Alert, Button, Heading } from '@navikt/ds-react'
import { useSoknadKafkaformat } from '../../queryhooks/useSoknadKafkaformat'
import { useVedtakForSoknad } from '../../queryhooks/useVedtakForSoknad'
import { useValgtFnr } from '../../utils/useValgtFnr'
import { Detaljer } from '../Detaljer'
import { Filter } from '../Filter'
import { VedtakOppsummering } from '../VedtakOppsummering'
import { InfoPanelPlassering, SoknadVariant, VisModus } from './komponentTyper'
import { filtrerNokler, SKJUL_I_DETALJER } from './hjelpefunksjoner'

export function SoknadInnholdRenderer({
    type,
    filter,
    setFilter,
    plassering,
    visModus,
}: {
    type: SoknadVariant
    filter: Filter[]
    setFilter: React.Dispatch<React.SetStateAction<Filter[]>>
    plassering: InfoPanelPlassering
    visModus: VisModus
}) {
    const [kafkaformatFilter, setKafkaformatFilter] = useState<Filter[]>([])
    const { data: kafkaformatData, isLoading: lasterKafka } = useSoknadKafkaformat(type.soknadId)
    const { fnr } = useValgtFnr()
    const {
        data: vedtakListe,
        isFetching: henterVedtak,
        isError: vedtakFeil,
        refetch: hentVedtak,
    } = useVedtakForSoknad(fnr, type.soknadId)

    const filtrertSoknad = filtrerNokler(type.objekt, SKJUL_I_DETALJER)
    const detaljer = <Detaljer soknadData={filtrertSoknad} aktivFilter={filter} setFilter={setFilter} />

    const kafkaDetaljer = lasterKafka ? (
        <span className="text-gray-400 text-sm">Laster kafkaformat...</span>
    ) : kafkaformatData ? (
        <Detaljer
            soknadData={filtrerNokler(kafkaformatData, new Set(['versjon']))}
            aktivFilter={kafkaformatFilter}
            setFilter={setKafkaformatFilter}
        />
    ) : (
        <span className="text-gray-400 text-sm">Ingen kafkaformat-data</span>
    )

    const vedtakPanel = (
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

    const kafkaInnhold = visModus === 'kafkaformat' ? kafkaDetaljer : detaljer

    if (plassering === InfoPanelPlassering.HORISONTAL) {
        if (visModus === 'begge') {
            return (
                <div className="flex h-full gap-4">
                    <div className="w-1/4 overflow-y-auto">{type.periodeInfo}</div>
                    <div className="w-[37.5%] overflow-y-auto">{detaljer}</div>
                    <div className="w-[37.5%] space-y-4 overflow-y-auto">
                        {kafkaDetaljer}
                        {vedtakPanel}
                    </div>
                </div>
            )
        }
        return (
            <div className="flex h-full gap-6">
                <div className="w-1/2 overflow-y-auto">{type.periodeInfo}</div>
                <div className="w-1/2 overflow-y-auto">
                    <div className="space-y-4">
                        {kafkaInnhold}
                        {vedtakPanel}
                    </div>
                </div>
            </div>
        )
    }

    if (visModus === 'begge') {
        return (
            <div className="space-y-4">
                {type.periodeInfo}
                <div className="flex gap-4">
                    <div className="w-1/2 overflow-y-auto">{detaljer}</div>
                    <div className="w-1/2 space-y-4 overflow-y-auto">
                        {kafkaDetaljer}
                        {vedtakPanel}
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-4">
            {type.periodeInfo}
            {kafkaInnhold}
            {vedtakPanel}
        </div>
    )
}
