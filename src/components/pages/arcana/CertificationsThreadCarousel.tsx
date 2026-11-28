import React, { useState, useEffect, useMemo } from 'react';
import { X, ShieldCheck, ExternalLink } from 'lucide-react';
import { fetchPartnersSocialProof } from '../../../lib/supabaseService';
import { PartnerSocialProofRow } from '../../../types/database';

export interface PartnerItem {
  id: string;
  name: string;
  logoImage: string;
  altText: string;
  linkUrl: string | null;
}

function mapRowToPartnerItem(row: PartnerSocialProofRow): PartnerItem {
  return {
    id: row.id,
    name: row.name,
    logoImage: row.logo_url,
    altText: row.alt_text,
    linkUrl: row.link_url ?? null
  };
}

export const CertificationsThreadCarousel: React.FC = () => {
  const [partners, setPartners] = useState<PartnerItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedPartner, setSelectedPartner] = useState<PartnerItem | null>(null);

  useEffect(() => {
    let isMounted = true;
    fetchPartnersSocialProof()
      .then((rows) => {
        if (isMounted && rows && rows.length > 0) {
          setPartners(rows.map(mapRowToPartnerItem));
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleSelectPartner = (partner: PartnerItem) => {
    setSelectedPartner(partner);
    setShowModal(true);
  };

  // Ensure enough items in each half for a seamless -50% infinite marquee loop
  const loopItems = useMemo(() => {
    if (partners.length === 0) return [];
    const halfTrack: PartnerItem[] = [...partners];
    while (halfTrack.length < 8) {
      halfTrack.push(...partners);
    }
    return [...halfTrack, ...halfTrack];
  }, [partners]);

  return (
    <div className="space-y-2.5">
      {/* Header Bar */}
      <div className="flex items-center gap-2.5 px-0.5">
        <h3 className="font-display font-extrabold text-xl sm:text-2xl md:text-3xl text-stone-900 tracking-tight">
          Our Co-creating Partners
        </h3>
      </div>

      {/* CONTINUOUS RIGHT-TO-LEFT LOOP MARQUEE CONTAINER (full bleed, no left/right gutter) */}
      <div className="-mx-4 sm:-mx-6 overflow-hidden py-1">
        {isLoading ? (
          <div className="flex items-center gap-4 px-4 sm:px-6 overflow-hidden">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="w-24 sm:w-28 shrink-0 flex flex-col items-center gap-1.5 animate-pulse">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-stone-200" />
                <div className="h-2.5 w-16 rounded bg-stone-200" />
              </div>
            ))}
          </div>
        ) : loopItems.length === 0 ? (
          <div className="px-4 sm:px-6 py-2 text-xs text-stone-500">
            No partners published yet.
          </div>
        ) : (
          <div className="animate-partner-loop gap-3.5 sm:gap-4 flex items-start">
            {loopItems.map((partner, idx) => {
              const cardInner = (
                <>
                  {/* Circular Image Child */}
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden bg-stone-100 border border-stone-200/90 shadow-2xs mb-1.5 shrink-0">
                    <img
                      src={partner.logoImage}
                      alt={partner.altText || partner.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      referrerPolicy="no-referrer"
                      loading="lazy"
                    />
                  </div>

                  {/* Text Below: Partner / Organisation Name */}
                  <div className="w-full px-0.5">
                    <div className="text-[11px] sm:text-xs font-display font-bold text-stone-900 leading-tight group-hover:text-emerald-900 transition-colors break-words">
                      {partner.name}
                    </div>
                  </div>
                </>
              );

              if (partner.linkUrl) {
                return (
                  <a
                    key={`${partner.id}-${idx}`}
                    href={partner.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-24 sm:w-28 shrink-0 flex flex-col items-center text-center cursor-pointer group"
                    title={partner.altText || partner.name}
                  >
                    {cardInner}
                  </a>
                );
              }

              return (
                <button
                  key={`${partner.id}-${idx}`}
                  type="button"
                  onClick={() => handleSelectPartner(partner)}
                  className="w-24 sm:w-28 shrink-0 flex flex-col items-center text-center cursor-pointer group"
                  title={partner.altText || partner.name}
                >
                  {cardInner}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Partner Detail Modal on Click (when no link_url is set) */}
      {showModal && selectedPartner && (
        <div 
          className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setShowModal(false)}
        >
          <div 
            className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-stone-200 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-stone-100 pb-4">
              <div className="flex items-center gap-3">
                <img
                  src={selectedPartner.logoImage}
                  alt={selectedPartner.altText || selectedPartner.name}
                  className="w-12 h-12 rounded-xl object-cover border border-stone-200 shadow-xs shrink-0"
                  referrerPolicy="no-referrer"
                />
                <h3 className="font-display font-extrabold text-base sm:text-lg text-stone-900 leading-snug">
                  {selectedPartner.name}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="w-8 h-8 rounded-full border border-stone-200 hover:bg-stone-100 flex items-center justify-center text-stone-500 hover:text-stone-800 transition-colors cursor-pointer shrink-0"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {selectedPartner.altText && (
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  <span>Partner Overview</span>
                </div>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {selectedPartner.altText}
                </p>
              </div>
            )}

            {selectedPartner.linkUrl && (
              <div className="pt-1 flex justify-end">
                <a
                  href={selectedPartner.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold bg-[#173b28] text-white px-4 py-2 rounded-xl inline-flex items-center gap-1.5 hover:bg-[#122e1f] transition-colors"
                >
                  <span>Visit Partner</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
