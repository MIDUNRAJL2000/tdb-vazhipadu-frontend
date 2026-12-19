import { skipToken, useQuery } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { getOfferings, getTemples } from '../api/client'
import type { Offering } from '../api/types'
import LoadingMessage from '../components/LoadingMessage'
import OfferingResults from '../components/OfferingResults'
import OfferingSearch from '../components/OfferingSearch'
import QueryError from '../components/QueryError'
import ReplaceCartPrompt from '../components/ReplaceCartPrompt'
import TempleSelect from '../components/TempleSelect'
import { describeOfferingResults, filterOfferingsByName } from '../lib/offeringSearch'
import { useCartStore } from '../store/cartStore'
import { useLastOrderStore } from '../store/lastOrderStore'

const TEMPLE_PARAM = 'temple'
const SEARCH_PARAM = 'q'

function OfferingsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const urlSearchText = searchParams.get(SEARCH_PARAM) ?? ''
  const [searchText, setSearchText] = useState(urlSearchText)
  const [lastSeenUrlSearchText, setLastSeenUrlSearchText] = useState(urlSearchText)
  const [offeringAwaitingReplace, setOfferingAwaitingReplace] = useState<Offering | null>(null)
  const cartTempleId = useCartStore((cart) => cart.templeId)
  const cartHasLines = useCartStore((cart) => cart.lines.length > 0)
  const addOffering = useCartStore((cart) => cart.addOffering)
  const clearPlacedOrder = useLastOrderStore((lastOrder) => lastOrder.clearPlacedOrder)

  if (urlSearchText !== lastSeenUrlSearchText) {
    setLastSeenUrlSearchText(urlSearchText)
    setSearchText(urlSearchText)
  }

  const templesQuery = useQuery({ queryKey: ['temples'], queryFn: getTemples })
  const temples = templesQuery.data ?? []
  const selectedTemple =
    temples.find((temple) => temple.id === searchParams.get(TEMPLE_PARAM)) ?? temples.at(0)
  const selectedTempleId = selectedTemple?.id

  const offeringsQuery = useQuery({
    queryKey: ['offerings', selectedTempleId],
    queryFn: selectedTempleId ? () => getOfferings(selectedTempleId) : skipToken,
  })

  function updateSearchParam(name: string, value: string, replace: boolean) {
    setSearchParams(
      (currentParams) => {
        const nextParams = new URLSearchParams(currentParams)
        if (value === '') {
          nextParams.delete(name)
        } else {
          nextParams.set(name, value)
        }
        return nextParams
      },
      { replace },
    )
  }

  function startNewBookingWith(offering: Offering) {
    clearPlacedOrder()
    addOffering(offering)
  }

  function requestAddToCart(offering: Offering) {
    if (cartHasLines && cartTempleId !== offering.templeId) {
      setOfferingAwaitingReplace(offering)
      return
    }
    startNewBookingWith(offering)
  }

  function replaceCartWithAwaitingOffering() {
    if (offeringAwaitingReplace) {
      startNewBookingWith(offeringAwaitingReplace)
    }
    setOfferingAwaitingReplace(null)
  }

  function templeName(templeId: string | null): string {
    return temples.find((temple) => temple.id === templeId)?.name ?? 'another temple'
  }

  function changeTemple(templeId: string) {
    setOfferingAwaitingReplace(null)
    updateSearchParam(TEMPLE_PARAM, templeId, false)
  }

  function changeSearchText(text: string) {
    setSearchText(text)
    updateSearchParam(SEARCH_PARAM, text, true)
  }

  const offerings = offeringsQuery.data
  const offeringsFailed = offeringsQuery.isError && !offeringsQuery.isFetching
  const templesFailed = templesQuery.isError && !templesQuery.isFetching
  const matchingOfferings = offerings ? filterOfferingsByName(offerings, searchText) : []

  function describeOfferings(): string {
    if (offerings) {
      return describeOfferingResults(offerings.length, matchingOfferings.length, searchText)
    }
    if (offeringsFailed) {
      return ''
    }
    return 'Loading offerings…'
  }

  function renderOfferings(): ReactNode {
    if (!offerings) {
      return offeringsFailed ? (
        <QueryError
          message="Could not load offerings."
          onRetry={() => void offeringsQuery.refetch()}
        />
      ) : null
    }
    return (
      <>
        {offeringsFailed && (
          <QueryError
            message="Could not refresh offerings."
            onRetry={() => void offeringsQuery.refetch()}
          />
        )}
        <OfferingResults
          offerings={offerings}
          matchingOfferings={matchingOfferings}
          onClearSearch={() => changeSearchText('')}
          onAddToCart={requestAddToCart}
        />
      </>
    )
  }

  function renderContent(): ReactNode {
    if (!templesQuery.data) {
      return templesFailed ? (
        <QueryError
          message="Could not load temples."
          onRetry={() => void templesQuery.refetch()}
        />
      ) : (
        <LoadingMessage message="Loading temples…" />
      )
    }
    if (!selectedTempleId) {
      return <p>No temples are available right now.</p>
    }
    return (
      <>
        {templesFailed && (
          <QueryError
            message="Could not refresh temples."
            onRetry={() => void templesQuery.refetch()}
          />
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <TempleSelect
            temples={temples}
            selectedTempleId={selectedTempleId}
            onTempleChange={changeTemple}
          />
          <OfferingSearch
            searchText={searchText}
            onSearchTextChange={changeSearchText}
          />
        </div>
        <p role="status" className="text-stone-600">
          {describeOfferings()}
        </p>
        {offeringAwaitingReplace && (
          <ReplaceCartPrompt
            key={offeringAwaitingReplace.id}
            offeringName={offeringAwaitingReplace.name}
            cartTempleName={templeName(cartTempleId)}
            offeringTempleName={templeName(offeringAwaitingReplace.templeId)}
            onReplace={replaceCartWithAwaitingOffering}
            onKeep={() => setOfferingAwaitingReplace(null)}
          />
        )}
        {renderOfferings()}
      </>
    )
  }

  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Offerings</h1>
      {renderContent()}
    </section>
  )
}

export default OfferingsPage
