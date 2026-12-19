import { skipToken, useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { getOfferings, getTemples } from '../api/client'
import LoadingMessage from '../components/LoadingMessage'
import OfferingResults from '../components/OfferingResults'
import OfferingSearch from '../components/OfferingSearch'
import QueryError from '../components/QueryError'
import TempleSelect from '../components/TempleSelect'

const TEMPLE_PARAM = 'temple'
const SEARCH_PARAM = 'q'

function OfferingsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const searchText = searchParams.get(SEARCH_PARAM) ?? ''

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

  function renderOfferings(): ReactNode {
    if (offeringsQuery.isError && !offeringsQuery.isFetching) {
      return (
        <QueryError
          message="Could not load offerings."
          onRetry={() => void offeringsQuery.refetch()}
        />
      )
    }
    if (!offeringsQuery.isSuccess) {
      return <LoadingMessage message="Loading offerings…" />
    }
    return (
      <OfferingResults
        offerings={offeringsQuery.data}
        searchText={searchText}
        onClearSearch={() => updateSearchParam(SEARCH_PARAM, '', true)}
      />
    )
  }

  function renderContent(): ReactNode {
    if (templesQuery.isError && !templesQuery.isFetching) {
      return (
        <QueryError
          message="Could not load temples."
          onRetry={() => void templesQuery.refetch()}
        />
      )
    }
    if (!templesQuery.isSuccess) {
      return <LoadingMessage message="Loading temples…" />
    }
    if (!selectedTempleId) {
      return <p>No temples are available right now.</p>
    }
    return (
      <>
        <div className="grid gap-4 sm:grid-cols-2">
          <TempleSelect
            temples={temples}
            selectedTempleId={selectedTempleId}
            onTempleChange={(templeId) => updateSearchParam(TEMPLE_PARAM, templeId, false)}
          />
          <OfferingSearch
            searchText={searchText}
            onSearchTextChange={(text) => updateSearchParam(SEARCH_PARAM, text, true)}
          />
        </div>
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
