import { useTranslation } from 'react-i18next';
import { tr } from '../../presentacion/idioma';
import React from "react";
import "./Pagination.css";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems?: number;
  pageSize?: number;
  pageSizeOptions?: number[];
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  disabled?: boolean;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  pageSizeOptions = [10, 20, 50],
  onPageChange,
  onPageSizeChange,
  disabled = false,
}) => {
  useTranslation();
  if (totalPages <= 0 && (!totalItems || totalItems === 0)) {
    return null;
  }

  const getPageNumbers = (): (number | string)[] => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    if (currentPage <= 4) {
      return [1, 2, 3, 4, 5, "...", totalPages];
    }

    if (currentPage >= totalPages - 3) {
      return [
        1,
        "...",
        totalPages - 4,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    }

    return [
      1,
      "...",
      currentPage - 1,
      currentPage,
      currentPage + 1,
      "...",
      totalPages,
    ];
  };

  const pageNumbers = getPageNumbers();

  return (
    <div className="pagination">
      <div className="pagination__info">
        <span>
          {tr('Pagination.pagina') + ' '}{totalPages === 0 ? 0 : currentPage} {tr('Pagination.de') + ' '}{totalPages}
        </span>
        {onPageSizeChange && pageSize && (
          <div className="pagination__size-wrap">
            <label htmlFor="backoffice-page-size" className="pagination__size-label">
              {tr('Pagination.mostrar') + ' '}</label>
            <select
              id="backoffice-page-size"
              className="pagination__select"
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              disabled={disabled}
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt} {tr('Pagination.por_pag') + ' '}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="pagination__controls">
        <button
          type="button"
          className="pagination__btn"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={disabled || currentPage <= 1}
          aria-label={tr('Pagination.pagina_anterior')}
        >
          {tr('Paginacion.anterior') + ' '}</button>

        <div className="pagination__numbers">
          {pageNumbers.map((item, idx) => {
            if (item === "...") {
              return (
                <span key={`dots-${idx}`} className="pagination__ellipsis">
                  …
                </span>
              );
            }

            const pageNum = item as number;
            const isActive = pageNum === currentPage;

            return (
              <button
                key={pageNum}
                type="button"
                className={`pagination__number ${isActive ? "active" : ""}`}
                onClick={() => onPageChange(pageNum)}
                disabled={disabled || isActive}
                aria-current={isActive ? "page" : undefined}
              >
                {pageNum}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="pagination__btn"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={disabled || currentPage >= totalPages || totalPages === 0}
          aria-label={tr('Pagination.pagina_siguiente')}
        >
          {tr('Paginacion.siguiente') + ' '}</button>
      </div>
    </div>
  );
};
