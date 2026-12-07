import React, { useEffect, useState } from 'react'
import { InlineMessage, Search } from '@navikt/ds-react'

import { useFtaVedtakOppslag } from '../queryhooks/useFtaVedtakOppslag'
import { FetchError } from '../utils/fetch'
import { validerUuid } from '../utils/inputValidering'
import { useValgtFnr } from '../utils/useValgtFnr'

const FtaVedtakSokefelt = () => {
    const { settFnr } = useValgtFnr()
    const [id, setId] = useState<string>()
    const [feilmelding, setFeilmelding] = useState<string>()
    const { data: vedtak, error, isFetching, refetch } = useFtaVedtakOppslag(id)
    const ikkeFunnet = error instanceof FetchError && error.status === 404

    useEffect(() => {
        if (!vedtak?.fnr) return

        settFnr(vedtak.fnr)
        const timer = setTimeout(() => setId(undefined), 0)
        return () => clearTimeout(timer)
    }, [vedtak, settFnr])

    const handterSok = (input: string) => {
        const validertId = validerUuid(input.toLowerCase())
        if (!validertId) {
            setFeilmelding('ID må være en UUID på 36 tegn')
            setId(undefined)
            return
        }

        setFeilmelding(undefined)
        if (validertId === id) {
            void refetch()
        } else {
            setId(validertId)
        }
    }

    return (
        <div>
            <Search
                hideLabel={false}
                htmlSize="40"
                label="Vedtaks-ID"
                description="Intern ID eller vedtakUuid"
                error={feilmelding}
                onChange={() => {
                    setId(undefined)
                    setFeilmelding(undefined)
                }}
                onSearchClick={handterSok}
                onKeyDown={(evt) => {
                    if (evt.key === 'Enter') {
                        handterSok(evt.currentTarget.value)
                    }
                }}
            >
                <Search.Button loading={isFetching} />
            </Search>
            {!isFetching && ikkeFunnet && (
                <InlineMessage status="warning" role="alert" className="mt-2">
                    Fant ikke vedtak for oppgitt ID
                </InlineMessage>
            )}
            {!isFetching && error && !ikkeFunnet && (
                <InlineMessage status="error" role="alert" className="mt-2">
                    Kunne ikke hente vedtak. Prøv igjen.
                </InlineMessage>
            )}
        </div>
    )
}

export default FtaVedtakSokefelt
