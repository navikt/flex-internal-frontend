import React, { useEffect } from 'react'
import { BodyShort, Box, Button, DatePicker, Heading, HStack, InfoCard, VStack, useDatepicker } from '@navikt/ds-react'
import { CheckmarkCircleIcon, XMarkIcon } from '@navikt/aksel-icons'
import { useIsMutating } from '@tanstack/react-query'

import { FtaVedtak } from '../../queryhooks/useFtaVedtak'
import { ArbeidssokerperiodeResponse } from '../../queryhooks/useFlexArbeidssokerperioder'
import { useOppdaterFriskmeldtPeriode } from '../../queryhooks/useOppdaterFriskmeldtPeriode'
import { formaterDato, toDatePaakrevd } from '../../utils/dato-utils'
import Alert from '../alert/Alert'

interface Props {
    fnr: string
    vedtak: FtaVedtak
    perioder: ArbeidssokerperiodeResponse[]
}

export const EndreFriskmeldtPeriode = ({ fnr, vedtak, perioder }: Props) => {
    const oppdaterPeriode = useOppdaterFriskmeldtPeriode()
    const antallAktiveEndringer = useIsMutating()
    const { isSuccess, reset } = oppdaterPeriode

    useEffect(() => {
        if (isSuccess && antallAktiveEndringer > 0) {
            reset()
        }
    }, [isSuccess, antallAktiveEndringer, reset])
    const {
        datepickerProps: fomDatepickerProps,
        inputProps: fomInputProps,
        selectedDay: fom,
    } = useDatepicker({
        defaultSelected: toDatePaakrevd(vedtak.fom, 'vedtak.fom'),
        onDateChange: () => oppdaterPeriode.reset(),
    })
    const {
        datepickerProps: tomDatepickerProps,
        inputProps: tomInputProps,
        selectedDay: tom,
    } = useDatepicker({
        defaultSelected: toDatePaakrevd(vedtak.tom, 'vedtak.tom'),
        onDateChange: () => oppdaterPeriode.reset(),
    })
    const tilknyttedePerioder = perioder.filter((periode) => periode.vedtaksperiodeId === vedtak.id)
    const periode = tilknyttedePerioder.length === 1 ? tilknyttedePerioder[0] : undefined
    const erOverlapp = vedtak.behandletStatus === 'OVERLAPP'
    const statusTillaterDatoendring = vedtak.behandletStatus === 'BEHANDLET' || erOverlapp
    const kanEndreUtenPeriode = erOverlapp && tilknyttedePerioder.length === 0
    const kanOppdateres = statusTillaterDatoendring && (Boolean(periode) || kanEndreUtenPeriode)
    const fomStreng = fom ? formaterDato(fom, 'yyyy-MM-dd') : undefined
    const tomStreng = tom ? formaterDato(tom, 'yyyy-MM-dd') : undefined
    const ugyldigRekkefolge = Boolean(fomStreng && tomStreng && tomStreng < fomStreng)
    const erEndret =
        fomStreng !== vedtak.fom ||
        tomStreng !== vedtak.tom ||
        (periode && (fomStreng !== periode.vedtaksperiodeFom || tomStreng !== periode.vedtaksperiodeTom))

    return (
        <Box as="section" aria-label={`Endre periode for vedtak ${vedtak.id}`} borderWidth="1" padding="space-16">
            <VStack gap="space-16">
                <Heading level="3" size="xsmall">
                    Endre periode for vedtak {vedtak.id}
                </Heading>
                <BodyShort>
                    {kanEndreUtenPeriode
                        ? 'Ingen tilknyttet arbeidssøkerperiode funnet. Datoene oppdateres bare i sykepengesoknad-backend.'
                        : 'Oppdaterer fom og tom i både sykepengesoknad-backend og arbeidssøkerperioden.'}
                </BodyShort>
                {!statusTillaterDatoendring && (
                    <Alert variant="info">
                        Datoene kan bare endres for vedtak som har status BEHANDLET eller OVERLAPP.
                    </Alert>
                )}
                {!periode && !kanEndreUtenPeriode && (
                    <Alert variant="warning">
                        {tilknyttedePerioder.length === 0
                            ? 'Ingen tilknyttet arbeidssøkerperiode funnet. Datoene kan ikke oppdateres.'
                            : 'Flere arbeidssøkerperioder er knyttet til vedtaket. Datoene kan ikke oppdateres.'}
                    </Alert>
                )}
                {periode && (vedtak.fom !== periode.vedtaksperiodeFom || vedtak.tom !== periode.vedtaksperiodeTom) && (
                    <Alert variant="warning">
                        Datoene er ulike i systemene. Arbeidssøkerperioden er {periode.vedtaksperiodeFom} til{' '}
                        {periode.vedtaksperiodeTom}. Lagre for å bruke de valgte datoene i begge systemene.
                    </Alert>
                )}
                <HStack gap="space-16">
                    <DatePicker {...fomDatepickerProps}>
                        <DatePicker.Input
                            {...fomInputProps}
                            label="Fra og med"
                            size="small"
                            disabled={!kanOppdateres || oppdaterPeriode.isPending}
                            error={!fom ? 'Velg en gyldig fra og med-dato' : undefined}
                        />
                    </DatePicker>
                    <DatePicker {...tomDatepickerProps}>
                        <DatePicker.Input
                            {...tomInputProps}
                            label="Til og med"
                            size="small"
                            disabled={!kanOppdateres || oppdaterPeriode.isPending}
                            error={
                                !tom
                                    ? 'Velg en gyldig til og med-dato'
                                    : ugyldigRekkefolge
                                      ? 'Til og med må være lik eller etter fra og med'
                                      : undefined
                            }
                        />
                    </DatePicker>
                </HStack>
                {oppdaterPeriode.isError && <Alert variant="error">{oppdaterPeriode.error.message}</Alert>}
                {oppdaterPeriode.isSuccess && (
                    <InfoCard data-color="success">
                        <HStack align="start" gap="space-8" wrap={false}>
                            <InfoCard.Message className="min-w-0 flex-1" icon={<CheckmarkCircleIcon aria-hidden />}>
                                Datoene er oppdatert.
                            </InfoCard.Message>
                            <Button
                                type="button"
                                data-color="neutral"
                                variant="tertiary"
                                size="small"
                                onClick={() => oppdaterPeriode.reset()}
                                icon={<XMarkIcon title="Lukk" />}
                            />
                        </HStack>
                    </InfoCard>
                )}
                <HStack>
                    <Button
                        size="small"
                        loading={oppdaterPeriode.isPending}
                        disabled={
                            !kanOppdateres ||
                            oppdaterPeriode.isPending ||
                            !fom ||
                            !tom ||
                            ugyldigRekkefolge ||
                            (!erEndret && !oppdaterPeriode.isError)
                        }
                        onClick={() => {
                            if (kanOppdateres && fomStreng && tomStreng) {
                                oppdaterPeriode.mutate({
                                    fnr,
                                    vedtakId: vedtak.id,
                                    arbeidssokerperiodeId: periode?.id,
                                    fom: fomStreng,
                                    tom: tomStreng,
                                })
                            }
                        }}
                    >
                        Oppdater
                    </Button>
                </HStack>
            </VStack>
        </Box>
    )
}
