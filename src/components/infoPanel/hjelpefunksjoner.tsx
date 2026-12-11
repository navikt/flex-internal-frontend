//Detaljer Drawer
export const SKJUL_I_DETALJER = new Set([
    'id',
    'sykmeldingId',
    'status',
    'arbeidssituasjon',
    'ventetidSykmeldingUuid',
    'fom',
    'tom',
    'soknadPerioder',
])

export const SKJUL_I_SYKMELDING_DETALJER = new Set(['id'])

export function filtrerNokler(obj: object, skjul: Set<string>): object {
    return Object.fromEntries(Object.entries(obj).filter(([k]) => !skjul.has(k)))
}
