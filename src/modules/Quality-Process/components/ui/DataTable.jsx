import React, { useMemo, useState } from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';
import styles from './DataTable.module.css';

/**
 * Replaces jQuery DataTables (search + sort + paging).
 *  columns: [{ key, label, sortable?, render?(row, index), width?, align? }]
 *  data, rowKey (string | fn), onRowClick, loading, emptyText, toolbar (node)
 *  searchable (default true), pageSize (0 = no paging), pageSizeOptions, initialSort {key, dir}
 * Excel export: pass the same `data` to an xlsx util from the page.
 */
export default function DataTable({
  columns = [],
  data = [],
  searchPlaceholder = 'Search...',
  onRowClick,
  searchable = true,
  pageSize = 0,
  pageSizeOptions = [10, 25, 50, 100],
  rowKey,
  loading = false,
  emptyText = 'No records found.',
  toolbar,
  initialSort,
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sort, setSort] = useState(initialSort || { key: null, dir: 'asc' });
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(pageSize);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return data;
    return data.filter((row) => columns.some((c) => String(row[c.key] ?? '').toLowerCase().includes(q)));
  }, [data, columns, searchTerm]);

  const sorted = useMemo(() => {
    if (!sort.key) return filtered;
    const dir = sort.dir === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const av = a[sort.key];
      const bv = b[sort.key];
      if (av == null && bv == null) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      return String(av).localeCompare(String(bv), undefined, { numeric: true, sensitivity: 'base' }) * dir;
    });
  }, [filtered, sort]);

  const totalPages = size > 0 ? Math.max(1, Math.ceil(sorted.length / size)) : 1;
  const safePage = Math.min(page, totalPages);
  const rows = size > 0 ? sorted.slice((safePage - 1) * size, safePage * size) : sorted;

  const toggleSort = (c) => {
    if (!c.sortable) return;
    setSort((s) => (s.key === c.key ? { key: c.key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key: c.key, dir: 'asc' }));
  };

  const getKey = (row, i) => (typeof rowKey === 'function' ? rowKey(row) : rowKey ? row[rowKey] : i);
  const start = sorted.length === 0 ? 0 : (safePage - 1) * size + 1;
  const end = Math.min(safePage * size, sorted.length);

  const pageList = Array.from({ length: totalPages }, (_, i) => i + 1)
    .filter((p) => p === 1 || p === totalPages || Math.abs(p - safePage) <= 1)
    .reduce((acc, p) => (acc.length && p - acc[acc.length - 1] > 1 ? [...acc, '...', p] : [...acc, p]), []);

  return (
    <div className={styles.wrap}>
      {(searchable || toolbar) && (
        <div className={styles.toolbar}>
          <div>{toolbar}</div>
          {searchable && (
            <input
              type="text"
              className={styles.search}
              placeholder={searchPlaceholder}
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
            />
          )}
        </div>
      )}

      <div className={styles.scroll}>
        <table className={styles.table}>
          <thead>
            <tr>
              {columns.map((c) => (
                <th
                  key={c.key}
                  className={c.sortable ? styles.sortable : undefined}
                  style={{ width: c.width, textAlign: c.align }}
                  onClick={() => toggleSort(c)}
                  aria-sort={sort.key === c.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}
                >
                  {c.label}
                  {c.sortable && (
                    <span className={styles.sortIcon}>
                      {sort.key === c.key ? sort.dir === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} /> : <ChevronsUpDown size={14} />}
                    </span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length} className={styles.empty}>Loading...</td>
              </tr>
            ) : rows.length > 0 ? (
              rows.map((row, i) => (
                <tr key={getKey(row, i)} className={onRowClick ? styles.clickable : undefined} onClick={() => onRowClick?.(row)}>
                  {columns.map((c) => (
                    <td key={c.key} style={{ textAlign: c.align }}>{c.render ? c.render(row, i) : row[c.key]}</td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className={styles.empty}>{emptyText}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {pageSize > 0 && sorted.length > 0 && (
        <div className={styles.pager}>
          <span>
            Showing {start}-{end} of {sorted.length}
            <select
              className={styles.select}
              value={size}
              onChange={(e) => {
                setSize(Number(e.target.value));
                setPage(1);
              }}
              aria-label="Rows per page"
            >
              {[...new Set([pageSize, ...pageSizeOptions])].sort((a, b) => a - b).map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </span>
          <div className={styles.pages}>
            <button type="button" className={styles.pageBtn} disabled={safePage === 1} onClick={() => setPage(safePage - 1)}>Prev</button>
            {pageList.map((p, i) =>
              p === '...' ? (
                <span key={`gap${i}`}>...</span>
              ) : (
                <button key={p} type="button" className={`${styles.pageBtn} ${p === safePage ? styles.pageActive : ''}`} onClick={() => setPage(p)}>{p}</button>
              )
            )}
            <button type="button" className={styles.pageBtn} disabled={safePage === totalPages} onClick={() => setPage(safePage + 1)}>Next</button>
          </div>
        </div>
      )}
    </div>
  );
}
