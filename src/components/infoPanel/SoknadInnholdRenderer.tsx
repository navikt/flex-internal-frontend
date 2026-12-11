import React, { useState } from 'react'
import { useSoknadKafkaformat } from '../../queryhooks/useSoknadKafkaformat'
import { Detaljer } from './spmRekursjon/Detaljer'
import { Filter } from '../filter/Filter'
import { InfoPanelPlassering, SoknadVariant, VisModus } from './komponentTyper'
import { filtrerNokler, SKJUL_I_DETALJER } from './hjelpefunksjoner'
import VedtaksPanel from './HentVedtak'

export function SoknadInnholdRenderer({
    soknadType,
    filter,
    setFilter,
    plassering,
    visModus,
}: {
    soknadType: SoknadVariant
    filter: Filter[]
    setFilter: React.Dispatch<React.SetStateAction<Filter[]>>
    plassering: InfoPanelPlassering
    visModus: VisModus
}) {
    const filtrertSoknad = filtrerNokler(soknadType.objekt, SKJUL_I_DETALJER)
    const beggeTailwind = "w-1/2 overflow-y-auto"
    const spaceYTailwind = "space-y-4"

    if (plassering === InfoPanelPlassering.HORISONTAL) {
        if (visModus === 'begge') {
            return (
                <div className="flex h-full gap-4">
                    <div className="w-1/4 overflow-y-auto">{soknadType.periodeInfo}</div>
                    <div className="w-[37.5%] overflow-y-auto">
                        <Detaljer soknadData={filtrertSoknad} aktivFilter={filter} setFilter={setFilter} />
                    </div>
                    <div className="w-[37.5%] space-y-4 overflow-y-auto">
                        <KafkaDetaljer soknadType={soknadType} />
                        <VedtaksPanel soknadType={soknadType} />
                    </div>
                </div>
            )
        }
        return (
            <div className="flex h-full gap-6">
                <div className={beggeTailwind}>{soknadType.periodeInfo}</div>
                <div className={beggeTailwind}>
                    <div className={spaceYTailwind}>
                        <KafkaInnhold
                            soknadType={soknadType}
                            visModus={visModus}
                            filtrertSoknad={filtrertSoknad}
                            filter={filter}
                            setFilter={setFilter}
                        />
                        <VedtaksPanel soknadType={soknadType} />
                    </div>
                </div>
            </div>
        )
    }

    if (visModus === 'begge') {
        return (
            <div className={spaceYTailwind}>
                {soknadType.periodeInfo}
                <div className="flex gap-4">
                    <div className={beggeTailwind}>
                        <Detaljer soknadData={filtrertSoknad} aktivFilter={filter} setFilter={setFilter} />
                    </div>
                    <div className={beggeTailwind + spaceYTailwind}>
                        <KafkaDetaljer soknadType={soknadType} />
                        <VedtaksPanel soknadType={soknadType} />
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className={spaceYTailwind}>
            {soknadType.periodeInfo}
            <KafkaInnhold
                soknadType={soknadType}
                visModus={visModus}
                filtrertSoknad={filtrertSoknad}
                filter={filter}
                setFilter={setFilter}
            />
            <VedtaksPanel soknadType={soknadType} />
        </div>
    )
}

function KafkaDetaljer({ soknadType } : { soknadType: SoknadVariant }) {
    const [kafkaformatFilter, setKafkaformatFilter] = useState<Filter[]>([])
    const { data: kafkaformatData, isLoading: lasterKafka } = useSoknadKafkaformat(soknadType.soknadId)

    return lasterKafka ? (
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
}

function KafkaInnhold({
    soknadType,
    visModus,
    filtrertSoknad,
    filter,
    setFilter,
}: {
    soknadType: SoknadVariant
    visModus: VisModus
    filtrertSoknad: object
    filter: Filter[]
    setFilter: React.Dispatch<React.SetStateAction<Filter[]>>
}) {
    return visModus === 'kafkaformat' ? (
        <KafkaDetaljer soknadType={soknadType} />
    ) : (
        <Detaljer soknadData={filtrertSoknad} aktivFilter={filter} setFilter={setFilter} />
    )
}
