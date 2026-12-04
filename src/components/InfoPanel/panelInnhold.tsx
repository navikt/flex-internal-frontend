import React from 'react'
import { PanelInnhold } from './komponentTyper'

export function lagSykmeldingPanelInnhold(
    sykmelding: object,
    periodeInfo: React.ReactNode,
    ikonHeader?: Array<{ ikon: React.ReactNode; tekst: string }>,
): PanelInnhold {
    return {
        tittel: 'Sykmelding',
        ikonHeader,
        variant: { type: 'sykmelding', objekt: sykmelding, periodeInfo },
    }
}

export function lagSoknadPanelInnhold(
    soknad: object & { id: string },
    periodeInfo: React.ReactNode,
    ikonHeader?: Array<{ ikon: React.ReactNode; tekst: string }>,
): PanelInnhold {
    return {
        tittel: 'Søknad',
        ikonHeader,
        variant: { type: 'soknad', soknadId: soknad.id, objekt: soknad, periodeInfo },
    }
}

export function lagOppholdUtlandPanelInnhold(
    soknad: object & { id: string },
    periodeInfo: React.ReactNode,
): PanelInnhold {
    return {
        tittel: 'Opphold utland søknad',
        variant: { type: 'soknad', soknadId: soknad.id, objekt: soknad, periodeInfo },
    }
}

export function lagKlippetSoknadPanelInnhold(klippetSoknad: object): PanelInnhold {
    return {
        tittel: 'Klippet søknad',
        variant: { type: 'klippetSoknad', objekt: klippetSoknad },
    }
}

export function lagSammenlignPanelInnhold(
    objekt1: object,
    tittel1: string,
    objekt2: object,
    tittel2: string,
): PanelInnhold {
    return {
        tittel: 'Sammenligning',
        variant: { type: 'sammenlign', objekt1, tittel1, objekt2, tittel2 },
    }
}
