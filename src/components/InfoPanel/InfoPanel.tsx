import React, { useEffect, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { Button, Heading, ToggleGroup } from '@navikt/ds-react'
import { SidebarRightIcon, XMarkIcon } from '@navikt/aksel-icons'
import {
    InfoPanelPlassering,
    DetaljerDrawerProps,
    VisModus,
} from './komponentTyper'
import { PanelInnholdRenderer } from './PanelInnholdRenderer'

export default function InfoPanel({
    innhold,
    filter,
    setFilter,
    onLukk,
    plassering,
    setPlassering,
}: DetaljerDrawerProps) {
    const mounted = useSyncExternalStore(//Hva er dette?
        () => () => {},
        () => true,
        () => false,
    )
    const [visModus, setVisModus] = useState<VisModus>('vanlig')
    const erAapen = innhold !== null
    const erHorisontal = plassering === InfoPanelPlassering.HORISONTAL
    const erSoknad = innhold?.variant.type === 'soknad'
    const erBegge = visModus === 'begge'
    const erSammenlign = innhold?.variant.type === 'sammenlign'

    const drawerBredde = erSammenlign ? 900 : erSoknad && erBegge ? 900 : 450

    useEffect(() => {
        const root = document.getElementById('root')
        if (!root) return

        root.style.transition = 'padding-right 300ms ease-in-out'
        root.style.paddingRight = erAapen && plassering === 'hoyre' ? `${drawerBredde + 12}px` : ''

        return () => {
            root.style.paddingRight = ''
        }
    }, [erAapen, plassering, drawerBredde])

    if (!mounted) return null

    const posisjonKlasser = erHorisontal
        ? [
              'fixed bottom-0 left-0 z-[99999] flex h-1/2 w-full flex-col',
              'border-t border-gray-200 shadow-[0_-4px_24px_rgba(0,0,0,0.12)]',
              'transition-transform duration-300 ease-in-out',
              erAapen ? 'translate-y-0' : 'translate-y-full',
          ]
        : [
              'fixed top-0 right-0 z-[99999] flex h-full flex-col',
              erSammenlign ? 'w-[900px]' : erSoknad && erBegge ? 'w-[900px]' : 'w-[450px]',
              'border-l border-gray-200 shadow-[-4px_0_24px_rgba(0,0,0,0.12)]',
              'transition-[transform,width] duration-300 ease-in-out',
              erAapen ? 'translate-x-0' : 'translate-x-full',
          ]

    return createPortal(
        <div
            className={posisjonKlasser.join(' ')}
            style={{ backgroundColor: '#ffffff' }}
            role="dialog"
            aria-modal="true"
            aria-label={innhold?.tittel ?? 'Detaljer'}
        >
            <div className="flex items-center justify-between border-b border-gray-200 px-4 py-2">
                <div className="flex min-w-0 items-center gap-3">
                    <Heading size="small">{innhold?.tittel ?? ''}</Heading>
                    {innhold?.ikonHeader && innhold.ikonHeader.length > 0 && (
                        <div className="flex flex-col gap-0.5">
                            {innhold.ikonHeader.map((par, i) => (
                                <span key={i} className="flex items-center gap-1 text-xs text-gray-500">
                                    <span className="flex items-center" aria-hidden>
                                        {par.ikon}
                                    </span>
                                    {par.tekst}
                                </span>
                            ))}
                        </div>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    {erSoknad && (
                        <ToggleGroup
                            value={visModus}
                            onChange={(v) => setVisModus(v as VisModus)}
                            size="small"
                            data-color="neutral"
                        >
                            <ToggleGroup.Item value="vanlig" label="Detaljer" />
                            <ToggleGroup.Item value="kafkaformat" label="Kafka" />
                            <ToggleGroup.Item value="begge" label="Begge" />
                        </ToggleGroup>
                    )}
                    <Button
                        variant="tertiary"
                        size="small"
                        icon={<SidebarRightIcon aria-hidden />}
                        onClick={() => setPlassering(erHorisontal ? InfoPanelPlassering.VERTIKAL : InfoPanelPlassering.HORISONTAL)}
                        aria-label={erHorisontal ? 'Bytt til høyre side' : 'Bytt til bunnen'}
                        title={erHorisontal ? 'Bytt til høyre side' : 'Bytt til bunnen'}
                    />
                    <Button
                        variant="tertiary"
                        size="small"
                        icon={<XMarkIcon aria-hidden />}
                        onClick={onLukk}
                        aria-label="Lukk"
                    />
                </div>
            </div>
            <div className={`flex-1 px-4 py-2 text-sm ${erHorisontal ? 'overflow-hidden' : 'overflow-y-auto'}`}>
                {innhold && (
                    <PanelInnholdRenderer
                        variant={innhold.variant}
                        filter={filter}
                        setFilter={setFilter}
                        plassering={plassering}
                        visModus={visModus}
                    />
                )}
            </div>
        </div>,
        document.body,
    )
}
