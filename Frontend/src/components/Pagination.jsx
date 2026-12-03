import '../assets/css/components/Pagination.css';

function Pagination({ pageNumber, totalPages, setPageNumber }) {
  if (totalPages <= 0) {
    return null;
  }

  return (
    <div className="pagination">
      <button
        className="page-navigation"
        disabled={pageNumber === 1}
        onClick={() => setPageNumber(pageNumber - 1)}
      >
        ← <span>Previous</span>
      </button>

      <div className="page-numbers">
        {Array.from(
          { length: totalPages },
          (_, index) => index + 1
        ).map((page) => (
          <button
            key={page}
            className={`page-number ${
              pageNumber === page ? 'active' : ''
            }`}
            onClick={() => setPageNumber(page)}
          >
            {page}
          </button>
        ))}
      </div>

      <button
        className="page-navigation"
        disabled={pageNumber === totalPages}
        onClick={() => setPageNumber(pageNumber + 1)}
      >
        <span>Next</span> →
      </button>
    </div>
  );
}

export default Pagination;