import { useState } from 'react';
import { SOUTH_INDIA_STATES_META } from '@/mockData/regionalDiscovery';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/utils/cn';

const SVG_REGIONS = [
  {
    id: 'Telangana',
    label: 'Telangana',
    path: 'M 176.0 18.0 L 176.7 31.7 L 172.6 34.5 L 172.6 38.6 L 170.6 40.6 L 165.1 41.3 L 163.0 38.6 L 161.6 46.8 L 163.0 55.7 L 157.5 63.3 L 153.4 64.0 L 147.9 70.1 L 150.7 72.9 L 150.0 80.4 L 152.7 81.8 L 152.7 84.5 L 147.2 90.7 L 145.9 96.9 L 150.7 96.2 L 151.4 99.6 L 146.6 102.4 L 147.2 109.2 L 143.8 111.3 L 147.9 118.1 L 147.9 120.9 L 145.9 121.6 L 147.2 129.8 L 144.5 136.7 L 150.0 137.3 L 147.2 142.8 L 147.2 148.3 L 145.2 149.7 L 148.6 149.7 L 152.0 155.2 L 161.6 155.2 L 166.4 158.6 L 174.7 147.6 L 184.3 147.6 L 188.4 150.4 L 192.5 145.6 L 204.2 145.6 L 205.5 129.8 L 226.8 129.1 L 230.9 127.1 L 229.5 121.6 L 235.0 117.5 L 237.8 117.5 L 241.9 124.3 L 248.1 124.3 L 245.3 118.8 L 246.7 112.0 L 252.2 111.3 L 257.0 113.3 L 276.2 105.1 L 287.2 90.7 L 287.2 87.3 L 284.4 89.3 L 259.7 89.3 L 259.0 79.0 L 250.8 78.4 L 251.5 68.8 L 242.6 61.2 L 227.5 59.8 L 227.5 50.9 L 222.7 47.5 L 222.7 44.1 L 226.8 39.3 L 226.8 32.4 L 220.6 31.0 L 212.4 33.1 L 207.6 31.0 L 202.1 33.1 L 188.4 26.2 L 187.7 22.1 L 179.5 21.4 Z',
    labelX: 198,
    labelY: 96,
  },
  {
    id: 'Andhra Pradesh',
    label: 'Andhra Pradesh',
    path: 'M 382.5 42.7 L 379.8 42.0 L 373.6 47.5 L 372.9 53.7 L 368.1 56.4 L 353.7 54.4 L 348.2 46.8 L 344.8 45.4 L 341.4 48.2 L 340.0 55.7 L 331.7 55.0 L 329.7 57.1 L 330.4 70.8 L 321.5 69.4 L 311.9 74.2 L 311.2 66.0 L 307.7 64.6 L 309.1 75.6 L 305.0 80.4 L 290.6 85.2 L 290.6 91.4 L 285.1 96.2 L 278.2 107.2 L 259.0 116.1 L 250.1 113.3 L 248.1 114.7 L 248.1 118.8 L 251.5 121.6 L 249.4 127.1 L 241.2 127.1 L 235.7 120.2 L 232.3 122.9 L 233.7 128.4 L 228.2 131.9 L 207.6 132.5 L 206.2 148.3 L 193.9 148.3 L 189.8 153.1 L 175.4 151.1 L 168.5 161.4 L 161.0 157.9 L 150.7 157.9 L 147.2 153.1 L 138.3 151.1 L 134.2 157.2 L 134.9 161.4 L 130.8 170.3 L 137.6 175.1 L 137.6 182.6 L 133.5 185.4 L 124.6 182.6 L 123.2 184.0 L 126.0 186.0 L 126.0 190.2 L 122.5 196.3 L 128.7 197.7 L 128.7 203.9 L 130.8 205.3 L 140.4 203.2 L 145.9 209.4 L 145.9 212.1 L 141.1 217.6 L 132.8 217.6 L 128.7 213.5 L 127.3 214.2 L 129.4 225.1 L 132.1 225.1 L 134.2 222.4 L 145.2 222.4 L 145.9 225.8 L 155.5 224.5 L 159.6 221.0 L 166.4 221.7 L 165.8 228.6 L 174.7 230.6 L 178.1 239.5 L 182.9 243.0 L 182.2 251.2 L 172.6 261.5 L 176.0 263.6 L 185.0 250.5 L 198.0 249.8 L 205.5 245.7 L 209.7 245.7 L 209.7 238.9 L 215.1 238.9 L 219.9 242.3 L 230.2 236.1 L 235.7 237.5 L 233.7 234.7 L 236.4 225.8 L 233.0 223.1 L 232.3 210.1 L 234.3 206.6 L 230.2 176.4 L 236.4 160.7 L 248.8 152.4 L 257.7 152.4 L 259.7 158.6 L 268.6 141.5 L 274.8 136.0 L 288.5 135.3 L 304.3 129.8 L 305.0 112.0 L 333.8 92.1 L 342.7 80.4 L 366.7 61.9 Z',
    labelX: 192,
    labelY: 195,
  },
  {
    id: 'Karnataka',
    label: 'Karnataka',
    path: 'M 141.8 68.8 L 137.6 75.6 L 133.5 77.7 L 133.5 81.1 L 125.3 91.4 L 119.8 91.4 L 115.7 95.5 L 112.9 105.1 L 95.8 103.7 L 90.3 99.6 L 93.1 105.8 L 88.9 117.5 L 70.4 119.5 L 68.4 116.8 L 65.6 116.8 L 54.0 125.7 L 43.7 128.4 L 44.4 132.5 L 49.8 133.9 L 49.8 140.8 L 43.7 151.8 L 43.7 174.4 L 40.9 183.3 L 37.5 186.7 L 41.6 188.8 L 41.6 195.0 L 45.0 197.0 L 47.8 214.2 L 52.6 224.5 L 55.3 251.2 L 59.4 258.8 L 64.2 258.8 L 86.9 281.4 L 108.8 291.7 L 111.6 296.5 L 121.2 297.2 L 126.7 291.0 L 139.7 293.7 L 151.4 288.2 L 154.1 282.1 L 145.9 281.4 L 143.8 279.3 L 143.8 276.6 L 147.9 272.5 L 145.9 270.4 L 146.6 264.2 L 152.7 261.5 L 152.7 257.4 L 156.8 255.3 L 161.6 255.3 L 170.6 260.1 L 180.2 249.8 L 180.2 244.3 L 174.7 239.5 L 174.0 233.4 L 169.9 233.4 L 163.7 229.9 L 165.1 223.8 L 161.0 223.1 L 155.5 227.2 L 143.1 229.3 L 141.8 224.5 L 136.3 224.5 L 132.8 227.9 L 127.3 227.2 L 127.3 223.1 L 124.6 220.3 L 126.0 211.4 L 130.8 210.7 L 133.5 214.2 L 141.1 214.2 L 143.1 211.4 L 139.0 205.9 L 134.2 208.0 L 127.3 206.6 L 126.0 199.1 L 119.8 197.7 L 119.8 194.3 L 123.9 188.1 L 121.2 185.4 L 121.2 181.9 L 124.6 179.2 L 130.8 181.9 L 134.9 181.2 L 134.9 176.4 L 128.7 171.6 L 128.7 164.1 L 132.1 160.7 L 132.8 153.8 L 137.0 148.3 L 146.6 149.7 L 146.6 142.8 L 150.0 140.1 L 149.3 136.7 L 145.2 136.0 L 147.9 127.7 L 145.9 125.7 L 144.5 108.5 L 145.9 103.1 L 152.7 98.3 L 152.0 95.5 L 145.9 96.2 L 146.6 91.4 L 152.0 84.5 L 151.4 73.6 Z',
    labelX: 98,
    labelY: 205,
  },
  {
    id: 'Kerala',
    label: 'Kerala',
    path: 'M 60.1 261.5 L 64.9 269.7 L 66.3 278.6 L 75.9 291.7 L 83.4 293.0 L 82.8 300.6 L 86.9 307.5 L 91.0 322.5 L 94.4 326.0 L 94.4 334.9 L 108.8 364.4 L 110.2 374.7 L 103.3 375.4 L 109.5 386.3 L 110.2 394.6 L 130.1 414.5 L 133.5 409.7 L 130.8 406.2 L 132.8 398.7 L 130.1 394.6 L 130.1 390.4 L 139.0 377.4 L 139.0 373.3 L 134.2 373.3 L 132.1 369.9 L 132.1 363.0 L 135.6 352.0 L 134.2 345.2 L 122.5 346.6 L 118.4 341.7 L 118.4 334.9 L 121.2 328.7 L 119.8 326.7 L 113.6 326.0 L 113.6 320.5 L 117.7 318.4 L 115.0 315.0 L 108.8 315.0 L 108.1 309.5 L 99.2 307.5 L 99.2 300.6 L 105.4 299.9 L 108.8 297.2 L 85.5 284.1 L 62.9 261.5 Z',
    labelX: 112,
    labelY: 342,
  },
  {
    id: 'Tamil Nadu',
    label: 'Tamil Nadu',
    path: 'M 230.2 238.9 L 222.0 244.3 L 211.7 242.3 L 211.7 248.5 L 205.5 248.5 L 195.9 252.6 L 186.3 252.6 L 177.4 266.3 L 161.0 258.1 L 156.8 258.1 L 155.5 262.9 L 149.3 265.6 L 147.9 269.0 L 150.0 270.4 L 150.0 273.8 L 145.9 278.0 L 156.2 280.0 L 155.5 288.2 L 140.4 296.5 L 131.5 295.8 L 128.0 293.7 L 123.2 299.2 L 110.2 299.2 L 105.4 302.7 L 102.0 302.7 L 102.0 305.4 L 111.6 307.5 L 111.6 312.3 L 116.4 312.3 L 120.5 317.7 L 120.5 320.5 L 115.7 321.9 L 115.7 324.6 L 121.2 323.9 L 123.9 327.3 L 123.9 331.5 L 121.2 335.6 L 122.5 342.4 L 124.6 344.5 L 131.5 342.4 L 137.0 343.1 L 138.3 351.4 L 134.2 368.5 L 141.1 371.2 L 141.8 377.4 L 132.1 391.8 L 135.6 398.0 L 133.5 404.2 L 135.6 411.0 L 132.1 416.5 L 137.6 419.9 L 145.2 422.0 L 156.2 414.5 L 161.0 413.8 L 163.7 391.8 L 193.9 382.9 L 189.8 380.8 L 189.8 373.3 L 201.4 357.5 L 201.4 351.4 L 204.2 347.2 L 213.8 343.8 L 218.6 343.8 L 224.1 346.6 L 224.1 330.1 L 219.3 327.3 L 219.3 321.9 L 224.1 318.4 L 221.3 313.6 L 221.3 295.8 L 215.1 293.7 L 214.5 290.3 L 217.9 284.8 L 224.1 284.1 L 233.0 272.5 L 238.5 254.0 L 239.2 242.3 Z',
    labelX: 184,
    labelY: 326,
  },
];

export function SouthIndiaInteractiveMap({ selectedState, onSelectState }) {
  const [hoveredId, setHoveredId] = useState(null);

  const inspectedId = hoveredId || (selectedState !== 'All States' ? selectedState : 'Tamil Nadu');
  const inspectedMeta =
    SOUTH_INDIA_STATES_META.find((s) => s.id === inspectedId) || SOUTH_INDIA_STATES_META[0];

  const handleKeyDown = (e, stateId) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectState(selectedState === stateId ? 'All States' : stateId);
    }
  };

  return (
    <div className="rounded-3xl border border-border bg-surface p-6 shadow-[var(--shadow-sm)]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-secondary">
            Interactive Regional Map
          </p>
          <h2 className="font-display text-lg font-bold text-foreground">
            Select a South Indian State or UT
          </h2>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-semibold">
          <span className="inline-flex items-center gap-1.5 text-primary">
            <span className="h-2.5 w-2.5 rounded-full bg-primary" />
            Demo Focus
          </span>
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            Planned Expansion
          </span>
        </div>
      </div>

      <svg
        viewBox="0 0 420 440"
        role="group"
        aria-label="Interactive South India Regional Map"
        className="mx-auto w-full max-w-sm"
      >
        {SVG_REGIONS.map((reg) => {
          const isSelected = selectedState === reg.id;
          const isHovered = hoveredId === reg.id;
          const isTN = reg.id === 'Tamil Nadu';

          let fillClass = isTN ? 'fill-primary/25' : 'fill-slate-200';
          if (isHovered) fillClass = isTN ? 'fill-primary/50' : 'fill-secondary/40';
          if (isSelected) fillClass = isTN ? 'fill-primary' : 'fill-secondary';

          return (
            <g key={reg.id}>
              <path
                d={reg.path}
                tabIndex={0}
                role="button"
                aria-pressed={isSelected}
                aria-label={`${reg.label} (${isTN ? 'Available Demonstration' : 'Planned Expansion'})`}
                onClick={() => onSelectState(isSelected ? 'All States' : reg.id)}
                onKeyDown={(e) => handleKeyDown(e, reg.id)}
                onMouseEnter={() => setHoveredId(reg.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(reg.id)}
                onBlur={() => setHoveredId(null)}
                className={cn(
                  'cursor-pointer stroke-white stroke-2 transition-colors focus:outline-none focus:stroke-accent focus:stroke-[3]',
                  fillClass
                )}
              />
              <text
                x={reg.labelX}
                y={reg.labelY}
                textAnchor="middle"
                className={cn(
                  'pointer-events-none text-[10px] font-bold',
                  isSelected ? 'fill-white' : 'fill-slate-800'
                )}
              >
                {reg.label}
              </text>
            </g>
          );
        })}

        {/* Puducherry Marker */}
        <g>
          <circle
            cx="222.4"
            cy="290.3"
            r="9"
            tabIndex={0}
            role="button"
            aria-pressed={selectedState === 'Puducherry'}
            aria-label="Puducherry (Planned Expansion)"
            onClick={() =>
              onSelectState(selectedState === 'Puducherry' ? 'All States' : 'Puducherry')
            }
            onKeyDown={(e) => handleKeyDown(e, 'Puducherry')}
            onMouseEnter={() => setHoveredId('Puducherry')}
            onMouseLeave={() => setHoveredId(null)}
            onFocus={() => setHoveredId('Puducherry')}
            onBlur={() => setHoveredId(null)}
            className={cn(
              'cursor-pointer stroke-white stroke-2 transition-colors focus:outline-none focus:stroke-primary',
              selectedState === 'Puducherry'
                ? 'fill-accent'
                : hoveredId === 'Puducherry'
                  ? 'fill-accent/80'
                  : 'fill-amber-300'
            )}
          />
          <text
            x="240"
            y="294"
            className="pointer-events-none fill-foreground text-[10px] font-bold"
          >
            Puducherry
          </text>
        </g>
      </svg>

      {/* Live Hover / Selection Status Panel */}
      <div className="mt-4 rounded-2xl border border-border bg-background p-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-display text-sm font-bold text-foreground">
            {inspectedMeta.id} ({inspectedMeta.code})
          </span>
          <Badge tone={inspectedMeta.isFocus ? 'success' : 'neutral'}>
            {inspectedMeta.status}
          </Badge>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">{inspectedMeta.summary}</p>
        <p className="text-[11px] font-medium text-secondary">
          PIN Prefix Range: {inspectedMeta.pinPrefixHint}
        </p>
      </div>

      {/* Accessible Quick State Buttons */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => onSelectState('All States')}
          className={cn(
            'rounded-lg border px-2.5 py-1 text-xs font-semibold',
            selectedState === 'All States'
              ? 'border-primary bg-primary text-on-primary'
              : 'border-border bg-background text-foreground hover:bg-muted'
          )}
        >
          All South India
        </button>
        {SOUTH_INDIA_STATES_META.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => onSelectState(s.id)}
            className={cn(
              'rounded-lg border px-2.5 py-1 text-xs font-semibold',
              selectedState === s.id
                ? 'border-primary bg-primary text-on-primary'
                : 'border-border bg-background text-foreground hover:bg-muted'
            )}
          >
            {s.id}
          </button>
        ))}
      </div>
    </div>
  );
}
