import React from 'react'
import { StethoscopeIcon } from '@navikt/aksel-icons'
import { Timeline } from '@navikt/ds-react'

import { erPeriodeInnenforTidsvindu } from '../../utils/tidslinjeUtils'
import { formaterDato, toDate } from '../../utils/dato-utils'
import { sorterSykmeldingGrupperEtterSignaturDato } from '../../utils/kombinertTidslinjeSortering'
import { ikonForSykmeldingPerioder, ikonParForSykmeldingPerioder } from '../../utils/tidslinjeIkonUtils'
import type { PanelInnhold } from '../infoPanel/komponentTyper'
import { lagSykmeldingPanelInnhold } from '../infoPanel/panelInnhold'
import ViktigeFeltForSykmelding from '../periodeinfo/ViktigeFeltForSykmelding'
import {
    perioderMedDatoer,
    sorterPerioder,
    sykmeldingStatus,
    SykmeldingerPerArbeidsgiver,
} from '../sykmelding/sykmeldingTidslinjeUtils'

import type { SammenlignElement } from './useTidslinjeKombinert'

export type OnPeriodeValgt = (periodeId: string | null, kildeId: string | null, drawer: PanelInnhold | null) => void

interface Props {
    sykmeldingerGruppertPaArbeidsgiver: Map<string, SykmeldingerPerArbeidsgiver>
    aktivTidsvindu: { fra: Date; til: Date }
    aktivPeriodeId: string | null
    aktivDrawerKildeId: string | null
    onPeriodeValgt: OnPeriodeValgt
    sammenlignModus?: boolean
    sammenlignValgteIder?: string[]
    onSammenlignValgt?: (element: SammenlignElement) => void
}

export const lagSykmeldingRader = ({
    sykmeldingerGruppertPaArbeidsgiver,
    aktivTidsvindu,
    aktivPeriodeId,
    aktivDrawerKildeId,
    onPeriodeValgt,
    sammenlignModus = false,
    sammenlignValgteIder = [],
    onSammenlignValgt,
}: Props): React.ReactElement[] => {
    return sorterSykmeldingGrupperEtterSignaturDato(Array.from(sykmeldingerGruppertPaArbeidsgiver.entries())).flatMap(
        ([arbeidsgiverId, arbeidsgiver]) => {
            const perioderMedInnhold = arbeidsgiver.sykmeldinger.flatMap((sykmelding) => {
                const status = sykmeldingStatus(sykmelding.sykmeldingStatus?.statusEvent)
                const perioder = sorterPerioder(perioderMedDatoer(sykmelding))

                if (perioder.length === 0) return []

                const forstePeriode = perioder[0]
                const sistePeriode = perioder[perioder.length - 1]

                if (
                    !erPeriodeInnenforTidsvindu(
                        forstePeriode.startDato,
                        sistePeriode.sluttDato,
                        aktivTidsvindu.fra,
                        aktivTidsvindu.til,
                    )
                ) {
                    return []
                }

                const forstePeriodetype = sykmelding.sykmeldingsperioder[0]?.type
                const arbeidssituasjon = sykmelding.sykmeldingStatus?.brukerSvar?.arbeidssituasjon?.svar
                const harOptIn = sykmelding.optIn.length > 0
                const ikon = ikonForSykmeldingPerioder(perioder.length, forstePeriodetype, arbeidssituasjon, harOptIn)
                const periodeKey = `${sykmelding.id}-${forstePeriode.fom}-${sistePeriode.tom}`
                const periodeInfo = <ViktigeFeltForSykmelding sykmelding={sykmelding} perioder={perioder} />
                const sykmeldingAktivId = sykmelding.id
                const ikonHeader = ikonParForSykmeldingPerioder(
                    perioder.length,
                    forstePeriodetype,
                    arbeidssituasjon,
                    harOptIn,
                )

                const erValgtPeriode = aktivDrawerKildeId === sykmeldingAktivId
                const erSammenlignValgt = sammenlignValgteIder.includes(sykmeldingAktivId)

                const sammenlignKantKlasse = erSammenlignValgt ? 'shadow-[inset_0_0_0_4px_#0067c5]!' : undefined
                const normalKantKlasse = erValgtPeriode
                    ? 'shadow-[inset_0_0_0_4px_#dc2626]!'
                    : 'ring-1 ring-inset ring-white/95'

                return [
                    <Timeline.Period
                        start={forstePeriode.startDato}
                        end={sistePeriode.sluttDato}
                        status={status}
                        icon={ikon}
                        className={sammenlignModus ? sammenlignKantKlasse : normalKantKlasse}
                        key={periodeKey}
                        isActive={aktivPeriodeId === sykmeldingAktivId}
                        onSelectPeriod={() => {
                            if (sammenlignModus) {
                                const fomStr = formaterDato(toDate(forstePeriode.fom), 'd MMM yyyy')
                                const tomStr = formaterDato(toDate(sistePeriode.tom), 'd MMM yyyy')
                                onSammenlignValgt?.({
                                    kildeId: sykmeldingAktivId,
                                    objekt: sykmelding,
                                    tittel: `Sykmelding ${fomStr}–${tomStr}`,
                                })
                            } else if (aktivDrawerKildeId === sykmeldingAktivId) {
                                onPeriodeValgt(null, null, null)
                            } else {
                                onPeriodeValgt(
                                    sykmeldingAktivId,
                                    sykmeldingAktivId,
                                    lagSykmeldingPanelInnhold(sykmelding, periodeInfo, ikonHeader),
                                )
                            }
                        }}
                    />,
                ]
            })

            if (perioderMedInnhold.length === 0) return []

            return [
                <Timeline.Row
                    key={`syk-${arbeidsgiverId}`}
                    label={arbeidsgiver.label}
                    icon={<StethoscopeIcon aria-hidden fontSize="1.5rem" />}
                >
                    {perioderMedInnhold}
                </Timeline.Row>,
            ]
        },
    )
}
