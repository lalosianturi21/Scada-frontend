import { cn } from '@/utils/cn'

interface SamopiLogoProps {
  className?: string
  showSubtitle?: boolean
  compact?: boolean
}

export function SamopiLogo({
  className,
  showSubtitle = true,
  compact = false,
}: SamopiLogoProps) {
  return (
    <div className={cn('inline-flex flex-col select-none', className)}>
      <div className="flex items-center">
        <span
          className={cn(
            'font-display font-extrabold leading-none tracking-[0.06em] text-[#F4F7FA]',
            compact ? 'text-[17px]' : 'text-[26px]'
          )}
        >
          SAM
        </span>

        {/* Gear + Circuit Brain replacing the "O" */}
        <svg
          viewBox="0 0 64 64"
          className={cn(
            'mx-[1px] shrink-0 text-[#F4F7FA]',
            compact ? 'h-[24px] w-[24px]' : 'h-[36px] w-[36px]'
          )}
          fill="none"
        >
          {/* 12-tooth industrial gear */}
          <path
            fill="currentColor"
            fillRule="evenodd"
            clipRule="evenodd"
            d="M28.5 4h7l1.3 5.2a22.5 22.5 0 0 1 5.1 2.1l4.6-2.8 5 4.9-2.8 4.6a22.5 22.5 0 0 1 2.1 5.1L56 24.5v7l-5.2 1.3a22.5 22.5 0 0 1-2.1 5.1l2.8 4.6-4.9 5-4.6-2.8a22.5 22.5 0 0 1-5.1 2.1L35.5 52h-7l-1.3-5.2a22.5 22.5 0 0 1-5.1-2.1l-4.6 2.8-5-4.9 2.8-4.6a22.5 22.5 0 0 1-2.1-5.1L8 31.5v-7l5.2-1.3a22.5 22.5 0 0 1 2.1-5.1l-2.8-4.6 4.9-5 4.6 2.8a22.5 22.5 0 0 1 5.1-2.1L28.5 4ZM32 15a13 13 0 1 0 0 26 13 13 0 0 0 0-26Z"
            transform="translate(0 4)"
          />
          {/* Inner AI Brain Circuit */}
          <g transform="translate(0 4)" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
            {/* Left hemisphere */}
            <path d="M30.5 20.5c-3.5 0-5.8 2.4-5.8 5.2 0 1.2.4 2.2 1 3-.9.8-1.4 2-1.4 3.3 0 2.6 2 4.5 4.8 4.5h1.4V20.5Z" />
            <path d="M27.2 24.5h1.8m-2.3 4h2.3m-1.6 4h1.6" />
            {/* Right hemisphere */}
            <path d="M33.5 20.5c3.5 0 5.8 2.4 5.8 5.2 0 1.2-.4 2.2-1 3 .9.8 1.4 2 1.4 3.3 0 2.6-2 4.5-4.8 4.5h-1.4V20.5Z" />
            <path d="M35 24.5h1.8m-1.8 4h2.3m-2.3 4h1.6" />
          </g>
        </svg>

        <span
          className={cn(
            'font-display font-extrabold leading-none tracking-[0.06em] text-[#F4F7FA]',
            compact ? 'text-[17px]' : 'text-[26px]'
          )}
        >
          PI
        </span>
      </div>

      {showSubtitle && (
        <span
          className={cn(
            'mt-1 font-medium uppercase text-[#B9C4CE]',
            compact ? 'text-[6.2px] tracking-[0.14em]' : 'text-[9.5px] tracking-[0.16em]'
          )}
        >
          INTELLIGENT AUTOMATION SOLUTIONS
        </span>
      )}
    </div>
  )
}
