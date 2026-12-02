import React, { memo } from 'react'
import { FiArrowRight } from 'react-icons/fi'
import { Link } from '../lib/router.jsx'
import SafeIcon from '../common/SafeIcon.jsx'

import ProductBeerImage from './ProductBeerImage.jsx'

const OptimizedBeerCard = memo(function OptimizedBeerCard({ product }) {
  const category = product.declared_category || product.category?.category_name || 'Beer'
  const producer = product.producer?.producer_name || 'Producer not recorded'

  return (
    <article>
      <Link
        to={`/products/${product.id}`}
        className="group block rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
      >
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-shadow group-hover:shadow-md">
          <ProductBeerImage
            product={product}
            alt={`${product.product_name} by ${producer}`}
            loading="lazy"
            className="aspect-[4/3] w-full bg-amber-50 object-cover"
          />
          <div className="p-5">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-amber-700">{category}</p>
            <h2 className="line-clamp-2 text-lg font-semibold text-gray-900">{product.product_name}</h2>
            <p className="mt-1 truncate text-sm text-gray-600">{producer}</p>
            <dl className="mt-4 flex gap-5 text-sm">
              {product.abv !== null && product.abv !== undefined && (
                <div>
                  <dt className="text-gray-500">ABV</dt>
                  <dd className="font-medium text-gray-800">{product.abv}%</dd>
                </div>
              )}
              {product.ibu !== null && product.ibu !== undefined && (
                <div>
                  <dt className="text-gray-500">IBU</dt>
                  <dd className="font-medium text-gray-800">{product.ibu}</dd>
                </div>
              )}
            </dl>
            <span className="mt-5 inline-flex items-center rounded font-medium text-amber-700 group-hover:text-amber-900">
              View product
              <SafeIcon icon={FiArrowRight} className="ml-2 h-4 w-4" />
            </span>
          </div>
        </div>
      </Link>
    </article>
  )
})

export default OptimizedBeerCard

