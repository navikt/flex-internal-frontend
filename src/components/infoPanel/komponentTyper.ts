import { Filter } from '../filter/Filter'
import React from 'react'

//useTidslinjeKombinert
export enum InfoPanelPlassering {
    HORISONTAL = 'bunn',
    VERTIKAL = 'hoyre',
}

//InfoPanel
export type PanelVariant = SykmeldingVariant | SoknadVariant | KlippVariant | SammenligningVariant

export type SykmeldingVariant = {
    type: 'sykmelding'
    objekt: object
    periodeInfo: React.ReactNode
}

export type SoknadVariant = {
    type: 'soknad' //Disse kan mulighens endres
    soknadId: string
    objekt: object
    periodeInfo: React.ReactNode
}

export type KlippVariant = {
    type: 'klippetSoknad'
    objekt: object
}

export type SammenligningVariant = {
    type: 'sammenlign'
    objekt1: object
    tittel1: string
    objekt2: object
    tittel2: string
}

export interface PanelInnhold {
    tittel: string
    ikonHeader?: Array<{ ikon: React.ReactNode; tekst: string }>
    variant: PanelVariant
}

export interface DetaljerDrawerProps {
    innhold: PanelInnhold | null
    filter: Filter[]
    setFilter: React.Dispatch<React.SetStateAction<Filter[]>>
    onLukk: () => void
    plassering: InfoPanelPlassering
    setPlassering: React.Dispatch<React.SetStateAction<InfoPanelPlassering>>
}

export type VisModus = 'vanlig' | 'kafkaformat' | 'begge'
