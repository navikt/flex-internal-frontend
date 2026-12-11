import React from 'react'
import { Filter, FilterFelt } from '../../filter/Filter'
import { erBladverdi, formaterVerdi, erObjekt } from './rekursjonHjelpFunksjoner'

const renderVerdi = (
    verdi: unknown,
    filter: Filter[],
    setFilter: React.Dispatch<React.SetStateAction<Filter[]>>,
    nokkel: string,
): React.ReactNode => {
    if (erBladverdi(verdi)) {
        return <span>{formaterVerdi(verdi)}</span>
    }

    if (Array.isArray(verdi)) {
        if (verdi.length === 0) return '[]'

        return (
            <ul className="ml-3 list-none">
                {verdi.map((element, indeks) => {
                    const elementSti = `${nokkel}[${indeks}]`

                    if (erBladverdi(element)) {
                        return (
                            <li key={elementSti} className="mt-0.5">
                                <FilterFelt
                                    prop={elementSti}
                                    verdi={element}
                                    filter={filter}
                                    setFilter={setFilter}
                                    markerRad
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
                    const nestetSti = nokkel ? `${nokkel}.${nokkel}` : nokkel
                    const bladverdi = erBladverdi(nestetVerdi)

                    return (
                        <div key={nestetSti} className="mt-0.5">
                            {bladverdi ? (
                                <FilterFelt
                                    prop={nestetSti}
                                    verdi={nestetVerdi}
                                    filter={filter}
                                    setFilter={setFilter}
                                    markerRad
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
                return (
                    <div key={nokkel} className="py-0.5">
                        <div className="flex min-w-0 items-baseline gap-1.5 text-ax-medium">
                            <span className="shrink-0 font-semibold text-gray-500">{nokkel}:</span>
                            {erBladverdi(verdi) && (
                                <FilterFelt //TODO!
                                    prop={nokkel}
                                    verdi={verdi}
                                    filter={filter}
                                    setFilter={setFilter}
                                    markerRad
                                    barn={<span className="text-gray-900">{formaterVerdi(verdi)}</span>}
                                />
                            )}
                        </div>
                        {!erBladverdi(verdi) && (
                            <div className="text-sm text-gray-900">{renderVerdi(verdi, filter, setFilter, nokkel)}</div>
                        )}
                    </div>
                )
            })}
        </div>
    )
}

//Rekursjon
export const Detaljer = ({
    soknadData,
    aktivFilter,
    setFilter,
}: {
    soknadData: object
    aktivFilter: Filter[]
    setFilter: React.Dispatch<React.SetStateAction<Filter[]>>
}) => <>{renderRotnivaa(soknadData, aktivFilter, setFilter)}</>
