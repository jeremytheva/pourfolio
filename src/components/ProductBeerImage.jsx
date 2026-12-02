import React, { useId, useState } from 'react'
import { beerAppearance, breweryWordmark, safeBeerImageSource } from '../lib/beerAppearance.js'

function GlassIllustration({ product, logoUrl }) {
  const id = useId()
  const [failedLogo, setFailedLogo] = useState(null)
  const colour = beerAppearance(product)
  const name = breweryWordmark(product.producer?.producer_name)
  const logo = safeBeerImageSource(logoUrl)
  const showLogo = logo && failedLogo !== logo
  const markSize = Math.min(16, 148 / Math.max(1, [...name].length * 0.58))
  const fill = (key) => 'url(#' + id + '-' + key + ')'
  return (
    <svg viewBox="0 0 320 320" className="block h-full w-full" preserveAspectRatio="xMidYMid meet"
      role="img" aria-label="Illustrated beer glass; colour estimated from style" data-beer-palette={colour.key}>
      <defs>
        <linearGradient id={id + '-beer'} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={colour.deep} />
          <stop offset=".24" stopColor={colour.light} />
          <stop offset=".55" stopColor={colour.light} />
          <stop offset="1" stopColor={colour.deep} />
        </linearGradient>
        <linearGradient id={id + '-glass'} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".65" />
          <stop offset=".12" stopColor="#ffffff" stopOpacity=".15" />
          <stop offset=".72" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor="#ffffff" stopOpacity=".42" />
        </linearGradient>
        <linearGradient id={id + '-foam'} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="1" stopColor={colour.foam} />
        </linearGradient>
        <clipPath id={id + '-body'}><path d="M77 40 Q160 22 243 40 L218 265 Q160 282 102 265 Z" /></clipPath>
      </defs>
      <ellipse cx="160" cy="278" rx="91" ry="10" fill="#513d29" opacity=".13" />
      <path d="M73 38 Q160 19 247 38 L222 268 Q160 287 98 268 Z" fill="#fff" fillOpacity=".58" stroke="#968879" strokeOpacity=".55" strokeWidth="2" />
      <g clipPath={fill('body')}>
        <rect x="75" y="41" width="170" height="225" fill={fill('beer')} />
        <path d="M74 43 Q160 20 246 43 V76 Q201 80 160 76 T74 76 Z" fill={fill('foam')} />
        <ellipse cx="160" cy="41" rx="82" ry="13" fill="#fff8e9" opacity=".95" />
        <rect x="75" y="42" width="170" height="225" fill={fill('glass')} />
        <g fill="#fff" opacity=".28">
          <circle cx="101" cy="98" r="2.2" /><circle cx="116" cy="118" r="1.5" />
          <circle cx="218" cy="107" r="2" /><circle cx="205" cy="129" r="1.5" />
          <circle cx="110" cy="222" r="2.5" /><circle cx="121" cy="240" r="1.5" />
          <circle cx="210" cy="216" r="2.2" /><circle cx="195" cy="245" r="1.8" />
        </g>
        {showLogo ? (
          <image href={logo} x="100" y="112" width="120" height="89" preserveAspectRatio="xMidYMid meet"
            onError={() => setFailedLogo(logo)} />
        ) : (
          <g fill="#fff" stroke="#36200f" strokeOpacity=".35" strokeWidth=".6" paintOrder="stroke">
            <path d="M110 148 L160 121 L210 148 M110 179 L160 206 L210 179" fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="1.7" />
            <text x="160" y="169" fontSize={markSize} fontWeight="700" textAnchor="middle" fontFamily="system-ui, sans-serif">{name}</text>
          </g>
        )}
      </g>
      <path d="M99 263 Q160 280 221 263 L219 272 Q160 288 101 272 Z" fill="#fff" fillOpacity=".72" stroke="#958675" strokeOpacity=".5" />
      <path d="M88 55 L109 252 M234 55 L213 252" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity=".48" />
      <text x="160" y="306" textAnchor="middle" fontSize="11" fill="#615344" fontFamily="system-ui, sans-serif">Style illustration</text>
    </svg>
  )
}

// logoUrl is optional and must come from a verified public producer-asset
// contract. The current catalogue response has no such field (#758).
function ResolvedProductImage({ product, source, logoUrl, className, alt, loading }) {
  const [failed, setFailed] = useState(false)
  if (source && !failed) {
    return <img src={source} alt={alt} loading={loading} className={className} onError={() => setFailed(true)} />
  }
  return <div className={className + ' relative overflow-hidden !bg-[#f5f0e8]'}><div className="absolute inset-0"><GlassIllustration key={logoUrl} product={product} logoUrl={logoUrl} /></div></div>
}

export default function ProductBeerImage({ product, logoUrl, className = '', alt = '', loading }) {
  const source = safeBeerImageSource(product.product_image)
  return <ResolvedProductImage key={source || 'placeholder'} product={product} source={source} logoUrl={logoUrl}
    className={className} alt={alt} loading={loading} />
}
