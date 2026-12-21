"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, ExternalLink, ListChecks, MapPin, Navigation } from "lucide-react";

export interface VenueWithCompetitions {
  id: number;
  name: string;
  shortName: string;
  address: string;
  mapUrl: string;
  imageUrl: string | null;
  description: string | null;
  competitions: Array<{
    id: number;
    code: string;
    title: string;
    room: string;
    competitionDate: string;
  }>;
}

export function VenuesClient({ venues }: { venues: VenueWithCompetitions[] }) {
  const [expandedId, setExpandedId] = useState<number | null>(null);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {venues.map((venue) => {
        const isOpen = expandedId === venue.id;
        return (
          <div
            key={venue.id}
            className="card-lift group rounded-2xl bg-white border border-[#e6e3d9] shadow-sm overflow-hidden flex flex-col"
          >
            <div className="aspect-[16/9] bg-[#fee2e2] relative overflow-hidden">
              <img
                src={venue.imageUrl || "/images/venue-tech.svg"}
                alt={venue.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute top-3 right-3 rounded-full bg-[#e3a72f] text-[#450a0a] font-bold px-3 py-1 text-xs shadow">
                {venue.competitions.length} รายการแข่งขัน
              </span>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <h2 className="font-head font-semibold text-xl text-[#450a0a]">
                  {venue.name}
                </h2>
                <p className="text-xs text-[#677089] flex items-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-[#c98d16] shrink-0" />
                  {venue.address}
                </p>
                {venue.description && (
                  <p className="text-sm text-[#1f2433] mt-2.5">
                    {venue.description}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <a
                  href={venue.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#991b1b] hover:bg-[#7f1d1d] text-white px-3.5 py-2 text-xs font-semibold"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  นำทาง
                </a>
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : venue.id)}
                  className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#991b1b] text-[#991b1b] hover:bg-[#fee2e2] px-3.5 py-2 text-xs font-semibold"
                >
                  <ListChecks className="w-3.5 h-3.5" />
                  รายการแข่งขัน ({venue.competitions.length})
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <Link
                  href={`/competitions?venue=${venue.id}`}
                  className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#fdf4e1] text-[#c98d16] hover:bg-[#e3a72f] hover:text-[#450a0a] px-3.5 py-2 text-xs font-semibold transition-colors"
                >
                  ตารางแข่งขัน
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>

              {isOpen && (
                <div className="pt-3 border-t border-[#e6e3d9] space-y-2">
                  {venue.competitions.length === 0 ? (
                    <p className="text-xs text-[#677089]">
                      ยังไม่มีรายการแข่งขันในสนามนี้
                    </p>
                  ) : (
                    venue.competitions.map((comp) => (
                      <div
                        key={comp.id}
                        className="rounded-xl bg-[#fef2f2] p-3 text-xs"
                      >
                        <div className="font-semibold text-[#450a0a]">
                          {comp.code} · {comp.title}
                        </div>
                        <div className="text-[#677089] mt-0.5">
                          {comp.competitionDate} · {comp.room}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
