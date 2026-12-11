import { erGyldigDato, formaterDato, toDate } from '../../../utils/dato-utils'

export const erObjekt = (verdi: unknown): verdi is Record<string, unknown> =>
    typeof verdi === 'object' && verdi !== null && !Array.isArray(verdi)

export const erDatostreng = (verdi: string): boolean => {
    if (!/^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d{1,9})?)?(?:Z|[+-]\d{2}:\d{2})?)?$/.test(verdi)) {
        return false
    }
    return erGyldigDato(toDate(verdi))
}

export const harTidspunkt = (verdi: string): boolean => /[T ]\d{2}:\d{2}/.test(verdi)

export const erTom = (verdi: unknown): boolean =>
    (Array.isArray(verdi) && verdi.length === 0) || (erObjekt(verdi) && Object.keys(verdi).length === 0)

export const erBladverdi = (verdi: unknown): boolean =>
    erGyldigDato(verdi) || (!Array.isArray(verdi) && !erObjekt(verdi)) || erTom(verdi)

export const formaterVerdi = (verdi: unknown): string => {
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
