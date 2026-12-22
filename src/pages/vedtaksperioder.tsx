import React, { useState } from 'react'
import { addDays } from 'date-fns'
import { BodyShort, Button, HStack, InfoCard, Link, Radio, RadioGroup, ReadMore, Search } from '@navikt/ds-react'
import { InformationSquareIcon, XMarkIcon } from '@navikt/aksel-icons'
import { useMutation, useQueryClient, type UseMutationResult } from '@tanstack/react-query'

import { initialProps, PrefetchResults } from '../initialprops/initialProps'
import {
    FullVedtaksperiodeBehandling,
    useVedtaksperioderMedInntektsmeldinger,
} from '../queryhooks/useVedtaksperioderMedInntektsmeldinger'
import FnrSokefelt from '../components/fnr-sokefelt/FnrSokefelt'
import { TidslinjeVedtaksperioder } from '../components/tidslinje/TidslinjeVedtaksperioder'
import { fetchJsonMedRequestId } from '../utils/fetch'
import { InntektsmeldingView } from '../components/Inntektsmeldinger'
import { isNotProd, spannerUrl, sporingUrl } from '../utils/environment'
import { useIdenter } from '../queryhooks/useIdenter'
import { handterUuidValidering } from '../utils/inputValidering'
import { useValgtFnr } from '../utils/useValgtFnr'

export function cronJobTidspunktFraDager(baseDato: Date, dager: number): Date {
    return addDays(baseDato, dager)
}

const DayButton = ({ days, mutation }: { days: number; mutation: UseMutationResult<object, Error, Date> }) => (
    <Button
        size="small"
        variant="secondary"
        loading={mutation.isPending}
        onClick={() => mutation.mutate(cronJobTidspunktFraDager(new Date(), days))}
    >
        {days} dager
    </Button>
)

const AktorIDVisning = ({ fnr }: { fnr: string }) => {
    const { data: data } = useIdenter(fnr, true)
    if (!data) {
        return <p>Ingen data</p>
    }
    const aktorid = data.find((d) => d.gruppe === 'AKTORID')?.ident
    if (!aktorid) {
        return <p>Ingen aktør</p>
    }
    return (
        <>
            <ReadMore header="AktørID">
                <BodyShort>{aktorid}</BodyShort>
            </ReadMore>
            <Link href={`${sporingUrl()}/person/${aktorid}`} target="_blank">
                Spleis sporing
            </Link>
            <Link className="block" href={`${spannerUrl()}/person/${aktorid}`} target="_blank">
                Spanner
            </Link>
        </>
    )
}

const FnrVisning = ({
    sokeinput,
    vedtaksperioder,
}: {
    sokeinput: string
    vedtaksperioder: FullVedtaksperiodeBehandling[]
}) => {
    if (sokeinput === 'fnr') {
        return null
    }
    const fnrSet = new Set<string>()
    vedtaksperioder.forEach((vp) => {
        vp.soknader.forEach((s) => {
            fnrSet.add(s.fnr)
        })
    })
    const fnrList = [...fnrSet]

    return (
        <>
            <ReadMore header="Fødselsnummer">
                {[...fnrSet].map((f) => (
                    <div key={f}>{f}</div>
                ))}
            </ReadMore>
            {fnrList.length > 0 && <AktorIDVisning fnr={fnrList[0]} />}
        </>
    )
}

const Vedtaksperioder = ({ erMockBackend }: Pick<PrefetchResults, 'erMockBackend'>) => {
    const { fnr, nullstillFnr } = useValgtFnr()
    const [vedtaksperiodeId, setVedtaksperiodeId] = useState<string>()
    const [sokeinput, setSokeinput] = useState<'vedtaksperiodeid' | 'fnr'>('vedtaksperiodeid')

    const enabled =
        (sokeinput == 'fnr' && fnr !== undefined) ||
        (sokeinput == 'vedtaksperiodeid' && vedtaksperiodeId?.length === 36)
    const { data: data, isRefetching } = useVedtaksperioderMedInntektsmeldinger(fnr, vedtaksperiodeId, enabled)
    const queryClient = useQueryClient()

    const cronJobMutation = useMutation<object, Error, Date>({
        mutationFn: async (dato) => {
            return await fetchJsonMedRequestId<object>(
                `/api/flex-inntektsmelding-status/api/v1/cronjob?now=${dato.toISOString()}`,
                {
                    method: 'POST',
                },
            )
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ['vedtaksperioder', fnr],
            })
        },
    })
    return (
        <div className="flex-row space-y-4">
            <RadioGroup
                legend="Søk med:"
                size="small"
                onChange={(v) => {
                    setSokeinput(v)
                    setVedtaksperiodeId(undefined)
                    nullstillFnr()

                    queryClient.removeQueries({
                        queryKey: ['vedtaksperioder'],
                    })
                }}
                value={sokeinput}
            >
                <Radio value="vedtaksperiodeid">VedtaksperiodeId</Radio>
                <Radio value="fnr">Fødselsnummer</Radio>
            </RadioGroup>
            {sokeinput === 'fnr' && <FnrSokefelt erMockBackend={erMockBackend} />}
            {sokeinput === 'vedtaksperiodeid' && (
                <Search
                    className="w-80"
                    label="VedtaksperiodeID"
                    onSearchClick={(input) => {
                        queryClient.removeQueries({
                            queryKey: ['vedtaksperioder'],
                        })
                        handterUuidValidering(
                            input,
                            setVedtaksperiodeId,
                            undefined,
                            'VedtaksperiodeID må være en UUID på 36 tegn',
                        )
                    }}
                    onKeyDown={(evt) => {
                        if (evt.key === 'Enter') {
                            queryClient.removeQueries({
                                queryKey: ['vedtaksperioder'],
                            })
                            handterUuidValidering(
                                evt.currentTarget.value,
                                setVedtaksperiodeId,
                                undefined,
                                'VedtaksperiodeID må være en UUID på 36 tegn',
                            )
                        }
                    }}
                />
            )}
            <div className="space-x-2">
                <Button
                    size="small"
                    variant="secondary"
                    loading={isRefetching}
                    onClick={async () => {
                        await queryClient.invalidateQueries({
                            queryKey: ['vedtaksperioder'],
                        })
                    }}
                >
                    Reload
                </Button>
                {isNotProd() && (
                    <>
                        <DayButton days={0} mutation={cronJobMutation} />
                        <DayButton days={1} mutation={cronJobMutation} />
                        <DayButton days={14} mutation={cronJobMutation} />
                        <DayButton days={15} mutation={cronJobMutation} />
                        <DayButton days={27} mutation={cronJobMutation} />
                        <DayButton days={28} mutation={cronJobMutation} />
                        <DayButton days={60} mutation={cronJobMutation} />
                        <DayButton days={70} mutation={cronJobMutation} />
                        <DayButton days={95} mutation={cronJobMutation} />
                        <DayButton days={130} mutation={cronJobMutation} />
                    </>
                )}
            </div>
            {cronJobMutation.data && (
                <InfoCard data-color="info">
                    <HStack align="start" gap="space-8" wrap={false}>
                        <InfoCard.Message className="min-w-0 flex-1" icon={<InformationSquareIcon aria-hidden />}>
                            <pre className="overflow-x-auto">{JSON.stringify(cronJobMutation.data, null, 2)}</pre>
                        </InfoCard.Message>
                        <Button
                            type="button"
                            data-color="neutral"
                            variant="tertiary"
                            size="small"
                            onClick={() => cronJobMutation.reset()}
                            icon={<XMarkIcon title="Lukk" />}
                        />
                    </HStack>
                </InfoCard>
            )}
            {isRefetching && enabled && <span>Oppdaterer...</span>}
            {!isRefetching && data && data.vedtaksperioder.length === 0 && <span>Ingen vedtaksperioder</span>}
            {!isRefetching && typeof data !== 'undefined' && (
                <InntektsmeldingView inntektsmeldinger={data.inntektsmeldinger} />
            )}
            {!isRefetching && data && data.vedtaksperioder.length > 0 && (
                <>
                    <FnrVisning vedtaksperioder={data.vedtaksperioder} sokeinput={sokeinput} />
                    {sokeinput === 'fnr' && fnr?.length == 11 && <AktorIDVisning fnr={fnr} />}
                    <TidslinjeVedtaksperioder
                        vedtaksperioder={data.vedtaksperioder}
                        forelagteOpplysninger={data.forelagteOpplysninger}
                    />
                </>
            )}
        </div>
    )
}

export const getServerSideProps = initialProps

export default Vedtaksperioder
