import React from 'react'
import { BodyShort, Box, Label, Loader } from '@navikt/ds-react'

import Alert from '../components/alert/Alert'
import FnrSokefelt from '../components/fnr-sokefelt/FnrSokefelt'
import { initialProps } from '../initialprops/initialProps'
import { useSyketilfellebiter } from '../queryhooks/useVentetid'
import { useValgtFnr } from '../utils/useValgtFnr'

const SyketilfellebiterPage = () => {
    const { fnr } = useValgtFnr()
    const { data, isError, error, isLoading } = useSyketilfellebiter(fnr, fnr !== undefined)

    return (
        <div className="flex-row space-y-4">
            <FnrSokefelt />
            {isError && <Alert variant="error">Feil ved henting av ventetid: {String(error)}</Alert>}

            {!isError &&
                (isLoading ? (
                    <div className="flex items-center gap-2">
                        <Loader size="small" title="Laster" aria-live="polite" />
                        <BodyShort>Henter ventetid...</BodyShort>
                    </div>
                ) : data ? (
                    <Box>
                        <div className="mt-4">
                            <Label>Syketilfellebiter:</Label>
                            <div className="mt-2 rounded-sm bg-ax-neutral-200 p-3">
                                <pre className="whitespace-pre-wrap font-mono text-xs">
                                    {JSON.stringify(data, null, 2)}
                                </pre>
                            </div>
                        </div>
                    </Box>
                ) : null)}
        </div>
    )
}

export const getServerSideProps = initialProps

export default SyketilfellebiterPage
