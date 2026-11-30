import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

/** Replaces legacy location.search / URLSearchParams usage (?status=..&ncp=..). */
export default function useQueryParams() {
  const [searchParams, setSearchParams] = useSearchParams();
  const params = useMemo(() => Object.fromEntries(searchParams.entries()), [searchParams]);
  return { params, searchParams, setSearchParams, get: (k) => searchParams.get(k) };
}
