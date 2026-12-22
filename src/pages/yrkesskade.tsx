import React from 'react'
import { BodyShort, ReadMore, Table } from '@navikt/ds-react'
import { allExpanded, defaultStyles, JsonView } from 'react-json-view-lite'

import FnrSokefelt from '../components/fnr-sokefelt/FnrSokefelt'
import { initialProps } from '../initialprops/initialProps'
import { useYrkesskade } from '../queryhooks/useYrkesskade'
import { useValgtFnr } from '../utils/useValgtFnr'

const YrkesskadePage = () => {
    const { fnr } = useValgtFnr()

    const { data: data } = useYrkesskade(fnr, fnr !== undefined)

    return (
        <div className="flex-row space-y-4">
            <FnrSokefelt />
            {data && data.saker.length === 0 && <BodyShort>Fant ingen yrkesskadesaker</BodyShort>}
            {data && data.saker.length > 0 && (
                <Table size="small">
                    <Table.Header>
                        <Table.Row>
                            <Table.HeaderCell scope="col">Saksreferanse</Table.HeaderCell>
                            <Table.HeaderCell scope="col">Sakstype</Table.HeaderCell>
                            <Table.HeaderCell scope="col">Skadedato</Table.HeaderCell>
                            <Table.HeaderCell scope="col">Mottatt</Table.HeaderCell>
                            <Table.HeaderCell scope="col">Vedtaksdato</Table.HeaderCell>
                            <Table.HeaderCell scope="col">Resultat</Table.HeaderCell>
                            <Table.HeaderCell scope="col">Skadeart</Table.HeaderCell>
                            <Table.HeaderCell scope="col">Kilde</Table.HeaderCell>
                        </Table.Row>
                    </Table.Header>
                    <Table.Body>
                        {data.saker.map((sak) => (
                            <Table.Row key={sak.saksreferanse}>
                                <Table.DataCell>{sak.saksreferanse}</Table.DataCell>
                                <Table.DataCell>{sak.sakstype}</Table.DataCell>
                                <Table.DataCell>{sak.skadedato ?? '-'}</Table.DataCell>
                                <Table.DataCell>{sak.mottattdato}</Table.DataCell>
                                <Table.DataCell>{sak.vedtaksdato ?? '-'}</Table.DataCell>
                                <Table.DataCell>{sak.resultattekst}</Table.DataCell>
                                <Table.DataCell>{sak.skadeart}</Table.DataCell>
                                <Table.DataCell>{sak.kildetabell}</Table.DataCell>
                            </Table.Row>
                        ))}
                    </Table.Body>
                </Table>
            )}
            {data && (
                <ReadMore header="rådata">
                    <JsonView data={data} shouldExpandNode={allExpanded} style={defaultStyles} />
                </ReadMore>
            )}
        </div>
    )
}

export const getServerSideProps = initialProps

export default YrkesskadePage
