import { useState } from 'react';
import { ArrowRight, MapPin, Clock } from 'lucide-react';
import teacherAravindhanImg from '@/assets/images/teacher-aravindhan.jpg';
import teacherPriyaImg from '@/assets/images/teacher-priyadharshini.jpg';
import studentArtsImg from '@/assets/images/student-arts.jpg';
import studentOnlineImg from '@/assets/images/student-online-study.jpg';
import { SOUTH_INDIA_REGIONS } from '@/mockData/homeSections';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';

const MAP_STATES = [
  {
    id: 'ts',
    key: 'ts',
    label: 'Telangana',
    path: 'M 176.0 18.0 L 176.7 31.7 L 172.6 34.5 L 172.6 38.6 L 170.6 40.6 L 165.1 41.3 L 163.0 38.6 L 161.6 46.8 L 163.0 55.7 L 157.5 63.3 L 153.4 64.0 L 147.9 70.1 L 150.7 72.9 L 150.0 80.4 L 152.7 81.8 L 152.7 84.5 L 147.2 90.7 L 145.9 96.9 L 150.7 96.2 L 151.4 99.6 L 146.6 102.4 L 147.2 109.2 L 143.8 111.3 L 147.9 118.1 L 147.9 120.9 L 145.9 121.6 L 147.2 129.8 L 144.5 136.7 L 150.0 137.3 L 147.2 142.8 L 147.2 148.3 L 145.2 149.7 L 148.6 149.7 L 152.0 155.2 L 161.6 155.2 L 166.4 158.6 L 174.7 147.6 L 184.3 147.6 L 188.4 150.4 L 192.5 145.6 L 204.2 145.6 L 205.5 129.8 L 226.8 129.1 L 230.9 127.1 L 229.5 121.6 L 235.0 117.5 L 237.8 117.5 L 241.9 124.3 L 248.1 124.3 L 245.3 118.8 L 246.7 112.0 L 252.2 111.3 L 257.0 113.3 L 276.2 105.1 L 287.2 90.7 L 287.2 87.3 L 284.4 89.3 L 259.7 89.3 L 259.0 79.0 L 250.8 78.4 L 251.5 68.8 L 242.6 61.2 L 227.5 59.8 L 227.5 50.9 L 222.7 47.5 L 222.7 44.1 L 226.8 39.3 L 226.8 32.4 L 220.6 31.0 L 212.4 33.1 L 207.6 31.0 L 202.1 33.1 L 188.4 26.2 L 187.7 22.1 L 179.5 21.4 Z',
    labelX: 198,
    labelY: 66,
    isPrimaryFocus: false,
  },
  {
    id: 'ap',
    key: 'ap',
    label: 'Andhra Pradesh',
    path: 'M 382.5 42.7 L 379.8 42.0 L 373.6 47.5 L 372.9 53.7 L 368.1 56.4 L 353.7 54.4 L 348.2 46.8 L 344.8 45.4 L 341.4 48.2 L 340.0 55.7 L 331.7 55.0 L 329.7 57.1 L 330.4 70.8 L 321.5 69.4 L 311.9 74.2 L 311.2 66.0 L 307.7 64.6 L 309.1 75.6 L 305.0 80.4 L 290.6 85.2 L 290.6 91.4 L 285.1 96.2 L 278.2 107.2 L 259.0 116.1 L 250.1 113.3 L 248.1 114.7 L 248.1 118.8 L 251.5 121.6 L 249.4 127.1 L 241.2 127.1 L 235.7 120.2 L 232.3 122.9 L 233.7 128.4 L 228.2 131.9 L 207.6 132.5 L 206.2 148.3 L 193.9 148.3 L 189.8 153.1 L 175.4 151.1 L 168.5 161.4 L 161.0 157.9 L 150.7 157.9 L 147.2 153.1 L 138.3 151.1 L 134.2 157.2 L 134.9 161.4 L 130.8 170.3 L 137.6 175.1 L 137.6 182.6 L 133.5 185.4 L 124.6 182.6 L 123.2 184.0 L 126.0 186.0 L 126.0 190.2 L 122.5 196.3 L 128.7 197.7 L 128.7 203.9 L 130.8 205.3 L 140.4 203.2 L 145.9 209.4 L 145.9 212.1 L 141.1 217.6 L 132.8 217.6 L 128.7 213.5 L 127.3 214.2 L 129.4 225.1 L 132.1 225.1 L 134.2 222.4 L 145.2 222.4 L 145.9 225.8 L 155.5 224.5 L 159.6 221.0 L 166.4 221.7 L 165.8 228.6 L 174.7 230.6 L 178.1 239.5 L 182.9 243.0 L 182.2 251.2 L 172.6 261.5 L 176.0 263.6 L 185.0 250.5 L 198.0 249.8 L 205.5 245.7 L 209.7 245.7 L 209.7 238.9 L 215.1 238.9 L 219.9 242.3 L 230.2 236.1 L 235.7 237.5 L 233.7 234.7 L 236.4 225.8 L 233.0 223.1 L 232.3 210.1 L 234.3 206.6 L 230.2 176.4 L 236.4 160.7 L 248.8 152.4 L 257.7 152.4 L 259.7 158.6 L 268.6 141.5 L 274.8 136.0 L 288.5 135.3 L 304.3 129.8 L 305.0 112.0 L 333.8 92.1 L 342.7 80.4 L 366.7 61.9 Z',
    labelX: 192,
    labelY: 195,
    isPrimaryFocus: false,
  },
  {
    id: 'ka',
    key: 'ka',
    label: 'Karnataka',
    path: 'M 141.8 68.8 L 137.6 75.6 L 133.5 77.7 L 133.5 81.1 L 125.3 91.4 L 119.8 91.4 L 115.7 95.5 L 112.9 105.1 L 95.8 103.7 L 90.3 99.6 L 93.1 105.8 L 88.9 117.5 L 70.4 119.5 L 68.4 116.8 L 65.6 116.8 L 54.0 125.7 L 43.7 128.4 L 44.4 132.5 L 49.8 133.9 L 49.8 140.8 L 43.7 151.8 L 43.7 174.4 L 40.9 183.3 L 37.5 186.7 L 41.6 188.8 L 41.6 195.0 L 45.0 197.0 L 47.8 214.2 L 52.6 224.5 L 55.3 251.2 L 59.4 258.8 L 64.2 258.8 L 86.9 281.4 L 108.8 291.7 L 111.6 296.5 L 121.2 297.2 L 126.7 291.0 L 139.7 293.7 L 151.4 288.2 L 154.1 282.1 L 145.9 281.4 L 143.8 279.3 L 143.8 276.6 L 147.9 272.5 L 145.9 270.4 L 146.6 264.2 L 152.7 261.5 L 152.7 257.4 L 156.8 255.3 L 161.6 255.3 L 170.6 260.1 L 180.2 249.8 L 180.2 244.3 L 174.7 239.5 L 174.0 233.4 L 169.9 233.4 L 163.7 229.9 L 165.1 223.8 L 161.0 223.1 L 155.5 227.2 L 143.1 229.3 L 141.8 224.5 L 136.3 224.5 L 132.8 227.9 L 127.3 227.2 L 127.3 223.1 L 124.6 220.3 L 126.0 211.4 L 130.8 210.7 L 133.5 214.2 L 141.1 214.2 L 143.1 211.4 L 139.0 205.9 L 134.2 208.0 L 127.3 206.6 L 126.0 199.1 L 119.8 197.7 L 119.8 194.3 L 123.9 188.1 L 121.2 185.4 L 121.2 181.9 L 124.6 179.2 L 130.8 181.9 L 134.9 181.2 L 134.9 176.4 L 128.7 171.6 L 128.7 164.1 L 132.1 160.7 L 132.8 153.8 L 137.0 148.3 L 146.6 149.7 L 146.6 142.8 L 150.0 140.1 L 149.3 136.7 L 145.2 136.0 L 147.9 127.7 L 145.9 125.7 L 144.5 108.5 L 145.9 103.1 L 152.7 98.3 L 152.0 95.5 L 145.9 96.2 L 146.6 91.4 L 152.0 84.5 L 151.4 73.6 Z',
    labelX: 90,
    labelY: 152,
    isPrimaryFocus: false,
  },
  {
    id: 'kl',
    key: 'kl',
    label: 'Kerala',
    path: 'M 60.1 261.5 L 64.9 269.7 L 66.3 278.6 L 75.9 291.7 L 83.4 293.0 L 82.8 300.6 L 86.9 307.5 L 91.0 322.5 L 94.4 326.0 L 94.4 334.9 L 108.8 364.4 L 110.2 374.7 L 103.3 375.4 L 109.5 386.3 L 110.2 394.6 L 130.1 414.5 L 133.5 409.7 L 130.8 406.2 L 132.8 398.7 L 130.1 394.6 L 130.1 390.4 L 139.0 377.4 L 139.0 373.3 L 134.2 373.3 L 132.1 369.9 L 132.1 363.0 L 135.6 352.0 L 134.2 345.2 L 122.5 346.6 L 118.4 341.7 L 118.4 334.9 L 121.2 328.7 L 119.8 326.7 L 113.6 326.0 L 113.6 320.5 L 117.7 318.4 L 115.0 315.0 L 108.8 315.0 L 108.1 309.5 L 99.2 307.5 L 99.2 300.6 L 105.4 299.9 L 108.8 297.2 L 85.5 284.1 L 62.9 261.5 Z',
    labelX: 98,
    labelY: 320,
    isPrimaryFocus: false,
  },
  {
    id: 'tn',
    key: 'tn',
    label: 'Tamil Nadu',
    path: 'M 230.2 238.9 L 222.0 244.3 L 211.7 242.3 L 211.7 248.5 L 205.5 248.5 L 195.9 252.6 L 186.3 252.6 L 177.4 266.3 L 161.0 258.1 L 156.8 258.1 L 155.5 262.9 L 149.3 265.6 L 147.9 269.0 L 150.0 270.4 L 150.0 273.8 L 145.9 278.0 L 156.2 280.0 L 155.5 288.2 L 140.4 296.5 L 131.5 295.8 L 128.0 293.7 L 123.2 299.2 L 110.2 299.2 L 105.4 302.7 L 102.0 302.7 L 102.0 305.4 L 111.6 307.5 L 111.6 312.3 L 116.4 312.3 L 120.5 317.7 L 120.5 320.5 L 115.7 321.9 L 115.7 324.6 L 121.2 323.9 L 123.9 327.3 L 123.9 331.5 L 121.2 335.6 L 122.5 342.4 L 124.6 344.5 L 131.5 342.4 L 137.0 343.1 L 138.3 351.4 L 134.2 368.5 L 141.1 371.2 L 141.8 377.4 L 132.1 391.8 L 135.6 398.0 L 133.5 404.2 L 135.6 411.0 L 132.1 416.5 L 137.6 419.9 L 145.2 422.0 L 156.2 414.5 L 161.0 413.8 L 163.7 391.8 L 193.9 382.9 L 189.8 380.8 L 189.8 373.3 L 201.4 357.5 L 201.4 351.4 L 204.2 347.2 L 213.8 343.8 L 218.6 343.8 L 224.1 346.6 L 224.1 330.1 L 219.3 327.3 L 219.3 321.9 L 224.1 318.4 L 221.3 313.6 L 221.3 295.8 L 215.1 293.7 L 214.5 290.3 L 217.9 284.8 L 224.1 284.1 L 233.0 272.5 L 238.5 254.0 L 239.2 242.3 Z',
    labelX: 176,
    labelY: 320,
    isPrimaryFocus: true,
  },
];

const PORTRAIT_PINS = [
  {
    id: 'pin-ka',
    stateId: 'ka',
    img: studentOnlineImg,
    alt: 'Student learning online in Karnataka',
    ringColor: 'bg-purple-600',
    posClass: 'left-[27%] top-[51%]',
    sizeClass: 'h-11 w-11 sm:h-13 sm:w-13',
  },
  {
    id: 'pin-ap',
    stateId: 'ts',
    img: teacherAravindhanImg,
    alt: 'Mathematics educator supporting South India',
    ringColor: 'bg-yellow-400',
    posClass: 'left-[48%] top-[27%]',
    sizeClass: 'h-11 w-11 sm:h-12 sm:w-12',
  },
  {
    id: 'pin-tn-north',
    stateId: 'tn',
    img: teacherPriyaImg,
    alt: 'Primary educator in Chennai, Tamil Nadu',
    ringColor: 'bg-blue-600',
    posClass: 'left-[53%] top-[57%]',
    sizeClass: 'h-12 w-12 sm:h-14 sm:w-14',
  },
  {
    id: 'pin-tn-south',
    stateId: 'tn',
    img: studentArtsImg,
    alt: 'Student in Madurai, Tamil Nadu',
    ringColor: 'bg-emerald-500',
    posClass: 'left-[43%] top-[83%]',
    sizeClass: 'h-11 w-11 sm:h-13 sm:w-13',
  },
];

export function SouthIndiaMapSection() {
  const [activeId, setActiveId] = useState('tn');
  const activeRegion =
    SOUTH_INDIA_REGIONS.find((r) => r.id === activeId) || SOUTH_INDIA_REGIONS[0];

  return (
    <div className="overflow-hidden rounded-3xl border border-sky-200/80 bg-[#EAF6FF] p-6 sm:p-10">
      <div className="grid items-center gap-10 lg:grid-cols-12">
        {/* Left: K12-Inspired Two-Tone Blue South India Map + Portrait Pins + Callout Card */}
        <div className="relative mx-auto w-full max-w-[440px] lg:col-span-7">
          <div className="relative">
            <svg
              viewBox="0 0 420 440"
              role="img"
              aria-label="Interactive South India Regional Map"
              className="h-auto w-full drop-shadow-sm"
            >
            {MAP_STATES.map((st) => {
              const isSelected = activeId === st.id;
              const fillClass = isSelected ? 'fill-secondary' : 'fill-slate-200';

              return (
                <g key={st.key}>
                  <path
                    d={st.path}
                    tabIndex={0}
                    role="button"
                    aria-pressed={isSelected}
                    aria-label={`Select ${st.label}`}
                    onClick={() => setActiveId(st.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveId(st.id);
                      }
                    }}
                    className={cn(
                      'cursor-pointer stroke-white stroke-2 transition-colors duration-200 hover:fill-secondary/40 focus:outline-none',
                      isSelected && 'stroke-accent stroke-[3]',
                      fillClass
                    )}
                  />
                  <text
                    x={st.labelX}
                    y={st.labelY}
                    textAnchor="middle"
                    className={cn(
                      'pointer-events-none text-[10px] font-bold',
                      isSelected ? 'fill-white' : 'fill-slate-800'
                    )}
                  >
                    {st.label}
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
                aria-pressed={activeId === 'py'}
                aria-label="Select Puducherry"
                onClick={() => setActiveId('py')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveId('py');
                  }
                }}
                className={cn(
                  'cursor-pointer stroke-white stroke-2 transition-colors focus:outline-none',
                  activeId === 'py' ? 'fill-accent stroke-primary' : 'fill-amber-300 hover:fill-accent/80'
                )}
              />
              <text
                x="238"
                y="286"
                className="pointer-events-none fill-slate-800 text-[10px] font-bold"
              >
                Puducherry
              </text>
            </g>
          </svg>

          {/* Circular Student/Educator Portrait Pins */}
          {PORTRAIT_PINS.map((pin) => (
            <button
              key={pin.id}
              type="button"
              onClick={() => setActiveId(pin.stateId)}
              aria-label={pin.alt}
              className={cn(
                'absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white p-0.5 shadow-md transition-transform duration-200 hover:scale-110',
                pin.ringColor,
                pin.posClass,
                pin.sizeClass
              )}
            >
              <img
                src={pin.img}
                alt={pin.alt}
                loading="lazy"
                decoding="async"
                className="h-full w-full rounded-full object-cover object-top"
              />
            </button>
          ))}
          </div>

          {/* Floating White Callout Card */}
          <div className="relative z-10 mt-5 w-full rounded-2xl bg-white p-4 text-center shadow-[0_14px_30px_-8px_rgba(2,132,199,0.22)] sm:absolute sm:bottom-2 sm:right-0 sm:mt-0 sm:w-44">
            <div className="mx-auto flex h-[74px] w-[74px] flex-col items-center justify-center rounded-full bg-[#DDF4FD] px-2 text-[#0F172A]">
              <span className="font-display text-sm font-extrabold leading-none whitespace-nowrap">
                LKG–12
              </span>
              <span className="mt-1 text-[9px] font-bold uppercase tracking-wider text-[#0284C7] whitespace-nowrap">
                IST Live
              </span>
            </div>
            <p className="mt-2.5 font-display text-sm font-bold leading-snug text-[#0F172A]">
              Tamil-First Digital Schooling
            </p>
          </div>
        </div>

        {/* Right: Selected Region Details & Action */}
        <div className="space-y-5 lg:col-span-5">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#0284C7]">
              South India Service Regions
            </p>
            <h2 className="font-display text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
              {activeRegion.name}
            </h2>
            <p className="text-sm leading-relaxed text-[#475569]">
              {activeRegion.curriculumNote}
            </p>
          </div>

          <div className="space-y-3 rounded-2xl border border-sky-200/80 bg-white p-5 text-sm">
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]" />
              <div>
                <p className="text-[11px] font-bold uppercase text-[#64748B]">Key Hubs & Cities</p>
                <p className="font-medium text-[#0F172A]">{activeRegion.hubs}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]" />
              <div>
                <p className="text-[11px] font-bold uppercase text-[#64748B]">IST Coverage</p>
                <p className="font-medium text-[#0F172A]">
                  {activeRegion.coverage} • {activeRegion.istNote}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {SOUTH_INDIA_REGIONS.map((reg) => (
              <button
                key={reg.id}
                type="button"
                onClick={() => setActiveId(reg.id)}
                className={cn(
                  'rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors',
                  activeId === reg.id
                    ? 'border-[#0284C7] bg-[#0284C7] text-white'
                    : 'border-sky-200 bg-white text-[#0F172A] hover:bg-sky-50'
                )}
              >
                {reg.name.split(' (')[0]}
              </button>
            ))}
          </div>

          <Button variant="primary" to="/schools" className="rounded-full px-6">
            Find Regional Programs
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
