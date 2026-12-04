import React, { Fragment } from 'react'

import { erGyldigDato, formaterDato, toDate } from '../utils/dato-utils'

import { Filter, FilterFelt } from './Filter'

const erObjekt = (verdi: unknown): verdi is Record<string, unknown> =>
    typeof verdi === 'object' && verdi !== null && !Array.isArray(verdi)

const erDatostreng = (verdi: string): boolean => {
    if (!/^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d{1,9})?)?(?:Z|[+-]\d{2}:\d{2})?)?$/.test(verdi)) {
        return false
    }
    return erGyldigDato(toDate(verdi))
}

const harTidspunkt = (verdi: string): boolean => /[T ]\d{2}:\d{2}/.test(verdi)

const erTom = (verdi: unknown): boolean =>
    (Array.isArray(verdi) && verdi.length === 0) || (erObjekt(verdi) && Object.keys(verdi).length === 0)

const erBladverdi = (verdi: unknown): boolean =>
    erGyldigDato(verdi) || (!Array.isArray(verdi) && !erObjekt(verdi)) || erTom(verdi)

const formaterVerdi = (verdi: unknown): string => {
    if (erGyldigDato(verdi)) return formaterDato(verdi, 'd MMM yyyy HH:mm')
    if (typeof verdi === 'string') {
        if (erDatostreng(verdi)) {
            const dato = toDate(verdi)
            return formaterDato(dato, harTidspunkt(verdi) ? 'd MMM yyyy HH:mm' : 'd MMM yyyy')
        }
        return verdi
    }
    if (verdi === null) return 'null'
    if (verdi === undefined) return 'undefined'
    return String(verdi)
}

const renderVerdi = (
    verdi: unknown,
    filter: Filter[],
    setFilter: React.Dispatch<React.SetStateAction<Filter[]>>,
    sti: string,
): React.ReactNode => {
    if (erBladverdi(verdi)) {
        return <span>{formaterVerdi(verdi)}</span>
    }

    if (Array.isArray(verdi)) {
        if (verdi.length === 0) return '[]'

        return (
            <ul className="ml-3 list-none">
                {verdi.map((element, indeks) => {
                    const elementSti = `${sti}[${indeks}]`

                    if (erBladverdi(element)) {
                        return (
                            <li key={elementSti} className="mt-0.5">
                                <FilterFelt
                                    prop={elementSti}
                                    verdi={element}
                                    filter={filter}
                                    setFilter={setFilter}
                                    markerHeleRad
                                    barn={<span>{formaterVerdi(element)}</span>}
                                />
                            </li>
                        )
                    }

                    return (
                        <li key={elementSti} className={indeks > 0 ? 'mt-1 border-t border-gray-200 pt-1' : 'mt-0.5'}>
                            {renderVerdi(element, filter, setFilter, elementSti)}
                        </li>
                    )
                })}
            </ul>
        )
    }

    if (erObjekt(verdi)) {
        const nokler = Object.entries(verdi)
        if (nokler.length === 0) return '{}'

        return (
            <div className="ml-3">
                {nokler.map(([nokkel, nestetVerdi]) => {
                    const nestetSti = sti ? `${sti}.${nokkel}` : nokkel
                    const bladverdi = erBladverdi(nestetVerdi)

                    return (
                        <div key={nestetSti} className="mt-0.5">
                            {bladverdi ? (
                                <FilterFelt
                                    prop={nestetSti}
                                    verdi={nestetVerdi}
                                    filter={filter}
                                    setFilter={setFilter}
                                    markerHeleRad
                                    barn={
                                        <>
                                            <span className="font-semibold">{nokkel}:</span>{' '}
                                            {renderVerdi(nestetVerdi, filter, setFilter, nestetSti)}
                                        </>
                                    }
                                />
                            ) : (
                                <div className="flex items-center gap-1">
                                    <span className="font-semibold">{nokkel}:</span>
                                </div>
                            )}
                            {!bladverdi && renderVerdi(nestetVerdi, filter, setFilter, nestetSti)}
                        </div>
                    )
                })}
            </div>
        )
    }

    return <span>{formaterVerdi(verdi)}</span>
}

const renderRotnivaa = (
    objekt: object,
    filter: Filter[],
    setFilter: React.Dispatch<React.SetStateAction<Filter[]>>,
): React.ReactNode => {
    const nokler = Object.entries(objekt)
    return (
        <div className="divide-y divide-gray-100">
            {nokler.map(([nokkel, verdi]) => {
                const sti = nokkel
                const bladverdi = erBladverdi(verdi)

                return (
                    <div key={nokkel} className="py-0.5">
                        <div className="flex min-w-0 items-baseline gap-1.5 text-ax-medium">
                            <span className="shrink-0 font-semibold text-gray-500">{nokkel}:</span>
                            {bladverdi && (
                                <FilterFelt
                                    prop={sti}
                                    verdi={verdi}
                                    filter={filter}
                                    setFilter={setFilter}
                                    markerHeleRad
                                    barn={<span className="text-gray-900">{formaterVerdi(verdi)}</span>}
                                />
                            )}
                        </div>
                        {!bladverdi && (
                            <div className="text-sm text-gray-900">{renderVerdi(verdi, filter, setFilter, sti)}</div>
                        )}
                    </div>
                )
            })}
        </div>
    )
}

export const Detaljer = ({
    soknadData,
    aktivFilter,
    setFilter,
}: {
    soknadData: object
    aktivFilter: Filter[]
    setFilter: React.Dispatch<React.SetStateAction<Filter[]>>
}) => <Fragment>{renderRotnivaa(soknadData, aktivFilter, setFilter)}</Fragment>
