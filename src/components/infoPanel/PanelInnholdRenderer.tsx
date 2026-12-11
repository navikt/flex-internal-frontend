import React from 'react'
import { Detaljer } from './spmRekursjon/Detaljer'
import { Filter } from '../filter/Filter'
import { SammenlignDetaljer } from '../SammenlignDetaljer'
import { PanelVariant, InfoPanelPlassering, VisModus } from './komponentTyper'
import { filtrerNokler, SKJUL_I_SYKMELDING_DETALJER } from './hjelpefunksjoner'
import { SoknadInnholdRenderer } from './SoknadInnholdRenderer'

export function PanelInnholdRenderer({
    variant,
    filter,
    setFilter,
    plassering,
    visModus,
}: {
    variant: PanelVariant
    filter: Filter[]
    setFilter: React.Dispatch<React.SetStateAction<Filter[]>>
    plassering: InfoPanelPlassering
    visModus: VisModus
}) {
    switch (variant.type) {
        case 'sykmelding':
            if (plassering === InfoPanelPlassering.HORISONTAL) {
                return (
                    <div className="flex h-full gap-6">
                        <div className="w-1/2 overflow-y-auto">{variant.periodeInfo}</div>
                        <div className="w-1/2 overflow-y-auto">
                            <Detaljer
                                soknadData={filtrerNokler(variant.objekt, SKJUL_I_SYKMELDING_DETALJER)}
                                aktivFilter={filter}
                                setFilter={setFilter}
                            />
                        </div>
                    </div>
                )
            }
            return (
                <div className="space-y-4">
                    {variant.periodeInfo}
                    <Detaljer
                        soknadData={filtrerNokler(variant.objekt, SKJUL_I_SYKMELDING_DETALJER)}
                        aktivFilter={filter}
                        setFilter={setFilter}
                    />
                </div>
            )
        case 'soknad':
            return (
                <SoknadInnholdRenderer
                    soknadType={variant}
                    filter={filter}
                    setFilter={setFilter}
                    plassering={plassering}
                    visModus={visModus}
                />
            )
        case 'klippetSoknad':
            return <Detaljer soknadData={variant.objekt} aktivFilter={filter} setFilter={setFilter} />
        case 'sammenlign':
            return (
                <SammenlignDetaljer
                    objekt1={variant.objekt1}
                    tittel1={variant.tittel1}
                    objekt2={variant.objekt2}
                    tittel2={variant.tittel2}
                />
            )
    }
}
