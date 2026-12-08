/**
 * منطق مشترك للبحث والفلترة والترتيب والترقيم وحساب الإحصائيات
 * لتفادي تكرار المنطق بين محولات Firestore والذاكرة وضمان سلوك موحد.
 */
export function applyCarFiltersAndPagination(carsList, query = {}) {
  let result = [...carsList];

  const {
    search = '',
    status = 'all',
    brand = 'all',
    priceRange = 'all',
    minPrice,
    maxPrice,
    year = 'all',
    transmission = 'all',
    sort = 'newest',
    page = 1,
    limit = 50,
  } = query;

  if (search && String(search).trim()) {
    const q = String(search).trim().toLowerCase();
    result = result.filter(
      (c) =>
        c.name?.toLowerCase().includes(q) ||
        c.brand?.toLowerCase().includes(q) ||
        c.model?.toLowerCase().includes(q) ||
        String(c.year).includes(q)
    );
  }

  if (status && status !== 'all') {
    if (status === 'جديد' || status === 'مستعمل') {
      result = result.filter((c) => c.condition === status);
    } else if (status === 'محجوز') {
      result = result.filter((c) => c.availability === 'reserved');
    } else if (status === 'مباع') {
      result = result.filter((c) => c.availability === 'sold');
    } else if (status === 'متاحة' || status === 'متاح') {
      result = result.filter((c) => c.availability === 'available');
    } else {
      result = result.filter((c) => c.availability === status || c.condition === status);
    }
  }

  if (brand && brand !== 'all') {
    result = result.filter((c) => c.brand === brand);
  }

  if (transmission && transmission !== 'all') {
    result = result.filter((c) => c.transmission === transmission);
  }

  if (year && year !== 'all') {
    result = result.filter((c) => Number(c.year) === Number(year));
  }

  if (priceRange && priceRange !== 'all') {
    result = result.filter((c) => {
      if (priceRange === 'under_2m') return c.price < 2000000;
      if (priceRange === '2m_to_4m') return c.price >= 2000000 && c.price <= 4000000;
      if (priceRange === 'over_4m') return c.price > 4000000;
      return true;
    });
  }

  if (minPrice !== undefined && minPrice !== null && minPrice !== '') {
    result = result.filter((c) => c.price >= Number(minPrice));
  }
  if (maxPrice !== undefined && maxPrice !== null && maxPrice !== '') {
    result = result.filter((c) => c.price <= Number(maxPrice));
  }

  result.sort((a, b) => {
    if (sort === 'price_asc') return a.price - b.price;
    if (sort === 'price_desc') return b.price - a.price;
    if (sort === 'year_desc') return b.year - a.year;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const total = result.length;
  const numericPage = Math.max(1, Number(page) || 1);
  const numericLimit = Math.max(1, Math.min(100, Number(limit) || 50));
  const start = (numericPage - 1) * numericLimit;
  const items = result.slice(start, start + numericLimit);

  return {
    items,
    meta: {
      total,
      page: numericPage,
      limit: numericLimit,
      totalPages: Math.max(1, Math.ceil(total / numericLimit)),
    },
  };
}

export function computeCarStats(carsList) {
  return {
    total: carsList.length,
    available: carsList.filter((c) => c.availability === 'available').length,
    reserved: carsList.filter((c) => c.availability === 'reserved').length,
    sold: carsList.filter((c) => c.availability === 'sold').length,
  };
}
