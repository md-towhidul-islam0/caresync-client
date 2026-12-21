"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin } from "lucide-react";

export interface DivisionRegion {
  id: string;
  name: string;
  /** SVG path in 400x520 coordinate space */
  path: string;
  /** Label coordinates [x, y] */
  labelPos: [number, number];
  /** Base teal shade for subtle regional differentiation */
  fillClass: string;
}

const DIVISIONS: DivisionRegion[] = [
  {
    id: "Rangpur",
    name: "Rangpur",
    path: "M96,24 L118,20 L132,34 L148,30 L166,46 L184,48 L194,68 L188,92 L176,112 L154,122 L132,118 L114,104 L94,96 L80,78 L84,54 L76,40 Z",
    labelPos: [134, 72],
    fillClass: "fill-teal-500 dark:fill-teal-600",
  },
  {
    id: "Rajshahi",
    name: "Rajshahi",
    path: "M84,110 L114,104 L132,118 L154,122 L166,142 L162,174 L148,198 L128,210 L102,208 L82,194 L72,172 L78,144 L70,126 Z",
    labelPos: [118, 162],
    fillClass: "fill-teal-600 dark:fill-teal-700",
  },
  {
    id: "Mymensingh",
    name: "Mymensingh",
    path: "M176,112 L198,108 L226,114 L244,126 L248,148 L234,166 L208,172 L184,166 L166,142 Z",
    labelPos: [208, 142],
    fillClass: "fill-teal-500 dark:fill-teal-600",
  },
  {
    id: "Sylhet",
    name: "Sylhet",
    path: "M244,126 L276,120 L312,126 L332,140 L326,166 L308,184 L288,198 L264,192 L248,174 L248,148 Z",
    labelPos: [288, 158],
    fillClass: "fill-teal-600 dark:fill-teal-700",
  },
  {
    id: "Dhaka",
    name: "Dhaka",
    path: "M162,174 L184,166 L208,172 L234,166 L248,174 L256,204 L248,236 L232,262 L206,274 L182,266 L164,242 L152,216 L148,198 Z",
    labelPos: [202, 222],
    fillClass: "fill-teal-700 dark:fill-teal-600",
  },
  {
    id: "Khulna",
    name: "Khulna",
    path: "M102,208 L128,210 L148,198 L152,216 L164,242 L176,274 L168,314 L154,346 L132,362 L114,352 L104,316 L98,274 L92,238 Z",
    labelPos: [134, 286],
    fillClass: "fill-teal-600 dark:fill-teal-700",
  },
  {
    id: "Barishal",
    name: "Barishal",
    path: "M176,274 L206,274 L228,284 L232,316 L220,348 L198,362 L176,356 L168,328 L168,314 Z",
    labelPos: [198, 320],
    fillClass: "fill-teal-500 dark:fill-teal-600",
  },
  {
    id: "Chattogram",
    name: "Chattogram",
    path: "M248,236 L268,224 L292,234 L306,262 L314,302 L322,348 L328,396 L320,446 L306,472 L294,442 L288,392 L276,348 L256,318 L232,316 L228,284 L232,262 Z",
    labelPos: [284, 336],
    fillClass: "fill-teal-700 dark:fill-teal-700",
  },
];

/** Interactive Bangladesh 8-Division Map section placed below the Find Care CTA. */
export function BangladeshDivisionMap() {
  const router = useRouter();
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  function handleSelect(divisionName: string) {
    setSelected(divisionName);
    window.setTimeout(() => {
      router.push(`/specialists?division=${encodeURIComponent(divisionName)}`);
    }, 160);
  }

  return (
    <section
      id="bangladesh-map"
      aria-labelledby="bangladesh-map-heading"
      className="relative isolate scroll-mt-20 overflow-hidden bg-[#edf8fa] py-16 sm:py-20 lg:scroll-mt-28 lg:py-24 dark:bg-slate-900"
    >
      <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
        <header className="mx-auto max-w-3xl text-center">
          <p className="pl-[0.32em] text-[11px] font-semibold tracking-[0.32em] text-teal-600 uppercase sm:text-xs dark:text-teal-400">
            FIND
          </p>
          <h2
            id="bangladesh-map-heading"
            className="mt-3 text-3xl leading-tight font-extrabold tracking-tight text-blue-900 sm:text-4xl lg:text-[2.5rem] dark:text-white"
          >
            Find Doctors Across Bangladesh
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-[15px] dark:text-slate-300">
            Select any of the 8 divisions to browse verified specialists by area, city, or
            department.
          </p>
        </header>

        {/* Interactive Map Container */}
        <div className="relative mx-auto mt-8 flex max-w-xl flex-col items-center sm:mt-10 lg:mt-12">
          {/* Hover / Active Tooltip */}
          <div className="mb-4 flex h-9 items-center justify-center">
            {hovered ? (
              <span className="animate-in fade-in zoom-in-95 inline-flex items-center gap-2 rounded-full bg-blue-900 px-4 py-1.5 text-xs font-semibold text-white shadow-md duration-200 dark:bg-teal-600">
                <MapPin className="size-3.5 text-teal-300 dark:text-white" aria-hidden="true" />
                <span>{hovered}</span>
                <span className="text-blue-200 dark:text-teal-100">· Explore Doctors</span>
              </span>
            ) : (
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Hover or tap a division to explore doctors
              </span>
            )}
          </div>

          <svg
            viewBox="0 0 400 495"
            role="img"
            aria-label="Interactive map of Bangladesh divided into 8 administrative divisions"
            className="h-auto w-full max-w-[340px] select-none drop-shadow-[0_12px_28px_rgba(8,55,107,0.12)] sm:max-w-[420px] lg:max-w-[480px]"
          >
            {DIVISIONS.map((div) => {
              const isHovered = hovered === div.id;
              const isSelected = selected === div.id;

              return (
                <g
                  key={div.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`Find doctors in ${div.name} division`}
                  onClick={() => handleSelect(div.name)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleSelect(div.name);
                    }
                  }}
                  onMouseEnter={() => setHovered(div.id)}
                  onMouseLeave={() => setHovered(null)}
                  className="cursor-pointer outline-none"
                >
                  <path
                    d={div.path}
                    className={`stroke-[#edf8fa] stroke-[1.75] transition-all duration-300 ease-out dark:stroke-slate-900 ${
                      isSelected
                        ? "fill-blue-900 drop-shadow-[0_6px_14px_rgba(30,58,138,0.45)] dark:fill-teal-400"
                        : isHovered
                          ? "fill-teal-400 drop-shadow-[0_6px_12px_rgba(13,148,136,0.35)] dark:fill-teal-400"
                          : div.fillClass
                    }`}
                    style={{
                      transform: isSelected
                        ? "scale(0.98)"
                        : isHovered
                          ? "scale(1.03)"
                          : "scale(1)",
                      transformOrigin: `${div.labelPos[0]}px ${div.labelPos[1]}px`,
                    }}
                  />
                  <text
                    x={div.labelPos[0]}
                    y={div.labelPos[1]}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="pointer-events-none fill-slate-950 text-[11px] font-bold tracking-tight dark:fill-white"
                  >
                    {div.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </section>
  );
}
