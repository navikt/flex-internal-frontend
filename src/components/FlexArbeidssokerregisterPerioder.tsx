import React, { useState } from 'react'
import { Alert, Button, Detail, Heading, Table, TextField } from '@navikt/ds-react'
import { format } from 'date-fns'
import { DatePicker, useDatepicker } from '@navikt/ds-react'

import {
    PeriodebekreftelseResponse,
    useFlexArbeidssokerperioder,
    ArbeidssokerperiodeResponse,
} from '../queryhooks/useFlexArbeidssokerperioder'
import { useOppdaterArbeidssokerperiodeTomMutation } from '../queryhooks/useOppdaterArbeidssokerperiodeTom'
import { useOppdaterArbeidssokerperiodeFomMutation } from '../queryhooks/useOppdaterArbeidssokerperiodeFom'
import { useOppdaterArbeidssokerperiodeIdMutation } from '../queryhooks/useOppdaterArbeidssokerperiodeId'
import { now, toDate } from '../utils/dato-utils'

const EndreVedtaksperiodeFom: React.FC<{ periode: ArbeidssokerperiodeResponse }> = ({ periode }) => {
    const { datepickerProps, inputProps, selectedDay } = useDatepicker({
        defaultSelected: new Date(periode.vedtaksperiodeFom),
    })
    const formattertSelected = format(selectedDay ?? now(), 'yyyy-MM-dd')
    const oppdaterFom = useOppdaterArbeidssokerperiodeFomMutation()

    return (
        <div className="mt-4 mb-4">
            <DatePicker {...datepickerProps}>
                <DatePicker.Input {...inputProps} label="Endre Vedtaksperiode fra" size="small" />
            </DatePicker>
            {formattertSelected !== periode.vedtaksperiodeFom && (
                <Button
                    className="mt-4"
                    size="small"
                    variant="primary"
                    loading={oppdaterFom.isPending}
                    onClick={() => {
                        oppdaterFom.mutate({
                            request: {
                                id: periode.id,
                                vedtaksperiodeFom: formattertSelected,
                            },
                            fnr: periode.fnr,
                        })
                    }}
                >
                    Lagre ny Vedtaksperiode fra
                </Button>
            )}
        </div>
    )
}

const EndreVedtaksperiodeTom: React.FC<{ periode: ArbeidssokerperiodeResponse }> = ({ periode }) => {
    const { datepickerProps, inputProps, selectedDay } = useDatepicker({
        defaultSelected: new Date(periode.vedtaksperiodeTom),
    })
    const formattertSelected = format(selectedDay ?? now(), 'yyyy-MM-dd')
    const oppdaterTom = useOppdaterArbeidssokerperiodeTomMutation()

    return (
        <div className="mt-4 mb-4">
            <DatePicker {...datepickerProps}>
                <DatePicker.Input {...inputProps} label="Endre Vedtaksperiode til" size="small" />
            </DatePicker>
            {formattertSelected !== periode.vedtaksperiodeTom && (
                <Button
                    className="mt-4"
                    size="small"
                    variant="primary"
                    loading={oppdaterTom.isPending}
                    onClick={() => {
                        oppdaterTom.mutate({
                            request: {
                                id: periode.id,
                                vedtaksperiodeTom: formattertSelected,
                            },
                            fnr: periode.fnr,
                        })
                    }}
                >
                    Lagre ny Vedtaksperiode til
                </Button>
            )}
        </div>
    )
}

const EndreArbeidssokerperiodeId: React.FC<{ periode: ArbeidssokerperiodeResponse }> = ({ periode }) => {
    const [arbeidssokerperiodeId, setArbeidssokerperiodeId] = useState('')
    const oppdaterArbeidssokerperiodeId = useOppdaterArbeidssokerperiodeIdMutation()
    const erEndret =
        arbeidssokerperiodeId.trim() !== '' && arbeidssokerperiodeId !== periode.arbeidssokerregisterperiodeId

    return (
        <div className="mt-4 mb-4">
            <div className="flex flex-col">
                <TextField
                    id="arbeidssokerperiodeId"
                    type="text"
                    label="Endre Arbeidssøkerperiode ID"
                    size="small"
                    value={arbeidssokerperiodeId}
                    onChange={(e) => setArbeidssokerperiodeId(e.target.value)}
                />
                {erEndret && (
                    <Button
                        className="mt-4"
                        size="small"
                        variant="primary"
                        loading={oppdaterArbeidssokerperiodeId.isPending}
                        onClick={() => {
                            oppdaterArbeidssokerperiodeId.mutate({
                                request: {
                                    id: periode.id,
                                    arbeidssokerperiodeId: arbeidssokerperiodeId,
                                },
                                fnr: periode.fnr,
                            })
                        }}
                    >
                        Lagre ny Arbeidssøkerperiode ID
                    </Button>
                )}
            </div>
        </div>
    )
}

const PeriodebekreftelserTable: React.FC<{ periodebekreftelser: PeriodebekreftelseResponse[] }> = ({
    periodebekreftelser,
}) => {
    return (
        <Table size="small">
            <Table.Header>
                <Table.Row>
                    <Table.HeaderCell>ID</Table.HeaderCell>
                    <Table.HeaderCell>Sykepengesøknad ID</Table.HeaderCell>
                    <Table.HeaderCell>Fortsatt arbeidssøker</Table.HeaderCell>
                    <Table.HeaderCell>Inntekt underveis</Table.HeaderCell>
                    <Table.HeaderCell>Opprettet</Table.HeaderCell>
                    <Table.HeaderCell>Avsluttende søknad</Table.HeaderCell>
                </Table.Row>
            </Table.Header>
            <Table.Body>
                {periodebekreftelser.map((pb) => (
                    <Table.Row key={pb.id}>
                        <Table.DataCell>{pb.id}</Table.DataCell>
                        <Table.DataCell>{pb.sykepengesoknadId}</Table.DataCell>
                        <Table.DataCell>
                            {pb.fortsattArbeidssoker === true
                                ? 'Ja'
                                : pb.fortsattArbeidssoker === false
                                  ? 'Nei'
                                  : 'N/A'}
                        </Table.DataCell>
                        <Table.DataCell>{pb.inntektUnderveis ? 'Ja' : 'Nei'}</Table.DataCell>
                        <Table.DataCell>{format(toDate(pb.opprettet), 'dd.MM.yyyy HH:mm')}</Table.DataCell>
                        <Table.DataCell>{pb.avsluttendeSoknad ? 'Ja' : 'Nei'}</Table.DataCell>
                    </Table.Row>
                ))}
            </Table.Body>
        </Table>
    )
}

interface ArbeidssokerperioderTableProps {
    fnr: string
}

const ArbeidssokerperioderTable: React.FC<ArbeidssokerperioderTableProps> = ({ fnr }) => {
    const { data, isLoading, isError } = useFlexArbeidssokerperioder(fnr)
    const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set())

    if (isLoading) {
        return <div>Laster arbeidssøkerperioder...</div>
    }

    if (isError || !data) {
        return <Alert variant="error">Det oppsto en feil ved henting av arbeidssøkerperioder.</Alert>
    }

    const sortedPerioder = data.arbeidssokerperioder.sort(
        (a, b) => toDate(a.vedtaksperiodeFom).getTime() - toDate(b.vedtaksperiodeFom).getTime(),
    )

    const toggleRow = (id: string) => {
        setExpandedRows((prev) => {
            const newSet = new Set(prev)
            if (newSet.has(id)) {
                newSet.delete(id)
            } else {
                newSet.add(id)
            }
            return newSet
        })
    }

    return (
        <>
            <Heading size="small" className="mt-8">
                Arbeidssøkerperioder
            </Heading>
            <Detail spacing>Oversikt over registrerte arbeidssøkerperioder med tilhørende periodebekreftelser</Detail>
            <Table size="small">
                <Table.Header>
                    <Table.Row>
                        <Table.HeaderCell />
                        <Table.HeaderCell>ID</Table.HeaderCell>
                        <Table.HeaderCell>FNR</Table.HeaderCell>
                        <Table.HeaderCell>Vedtaksperiode ID</Table.HeaderCell>
                        <Table.HeaderCell>Vedtaksperiode fra</Table.HeaderCell>
                        <Table.HeaderCell>Vedtaksperiode til</Table.HeaderCell>
                        <Table.HeaderCell>Arbeidssøkerregisterperiode ID</Table.HeaderCell>
                        <Table.HeaderCell>Opprettet</Table.HeaderCell>
                        <Table.HeaderCell>Avsluttet</Table.HeaderCell>
                        <Table.HeaderCell>Avsluttet årsak</Table.HeaderCell>
                        <Table.HeaderCell>Antall periodebekreftelser</Table.HeaderCell>
                    </Table.Row>
                </Table.Header>
                <Table.Body>
                    {sortedPerioder.map((periode) => (
                        <React.Fragment key={periode.id}>
                            <Table.Row>
                                <Table.DataCell>
                                    <Button variant="tertiary" size="small" onClick={() => toggleRow(periode.id)}>
                                        {expandedRows.has(periode.id) ? 'Skjul' : 'Vis'}
                                    </Button>
                                </Table.DataCell>
                                <Table.DataCell>{periode.id}</Table.DataCell>
                                <Table.DataCell>{periode.fnr}</Table.DataCell>
                                <Table.DataCell>{periode.vedtaksperiodeId}</Table.DataCell>
                                <Table.DataCell>{periode.vedtaksperiodeFom}</Table.DataCell>
                                <Table.DataCell>{periode.vedtaksperiodeTom}</Table.DataCell>
                                <Table.DataCell>{periode.arbeidssokerregisterperiodeId}</Table.DataCell>
                                <Table.DataCell>{format(toDate(periode.opprettet), 'dd.MM.yyyy HH:mm')}</Table.DataCell>
                                <Table.DataCell>
                                    {periode.avsluttetTidspunkt &&
                                        format(toDate(periode.avsluttetTidspunkt), 'dd.MM.yyyy HH:mm')}
                                </Table.DataCell>
                                <Table.DataCell>{periode.avsluttetAarsak}</Table.DataCell>
                                <Table.DataCell>
                                    {periode.periodebekreftelser ? periode.periodebekreftelser.length : 0}
                                </Table.DataCell>
                            </Table.Row>
                            {expandedRows.has(periode.id) && (
                                <Table.Row>
                                    <Table.DataCell colSpan={11}>
                                        <div className="flex flex-col ax-md:flex-row ax-md:gap-8">
                                            <EndreVedtaksperiodeFom periode={periode} />
                                            <EndreVedtaksperiodeTom periode={periode} />
                                            <EndreArbeidssokerperiodeId periode={periode} />
                                        </div>
                                        {periode.periodebekreftelser && periode.periodebekreftelser.length > 0 ? (
                                            <PeriodebekreftelserTable
                                                periodebekreftelser={periode.periodebekreftelser}
                                            />
                                        ) : (
                                            <Alert variant="info" size="small">
                                                Ingen periodebekreftelser funnet.
                                            </Alert>
                                        )}
                                    </Table.DataCell>
                                </Table.Row>
                            )}
                        </React.Fragment>
                    ))}
                </Table.Body>
            </Table>
        </>
    )
}

export default ArbeidssokerperioderTable
