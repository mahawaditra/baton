"use client";

import { useMemo } from "react";
import type { InstrumentStatus } from "@/generated/prisma/client";
import { DataTable } from "@/components/DataTable";
import { columns, type InstrumentWithDisplayLocation } from "./columns";
import {
  StatusBadge,
  getStatusLabel,
  getConditionLabel,
} from "@/components/StatusBadge";
import { FacetFilter } from "@/components/FacetFilter";
import { EntityCard } from "@/components/EntityCard";
import { CollapsibleGroup } from "@/components/CollapsibleGroup";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/EmptyState";
import { SegmentedControl } from "@/components/SegmentedControl";
import { Hash, MapPin } from "lucide-react";
import { toggleSetValue } from "@/lib/utils";
import { useTableFit } from "@/lib/use-table-fit";
import { useUrlOption, useUrlSet, useUrlText } from "@/lib/use-url-state";

const MOBILE_SORT_OPTIONS = [
  { id: "section", label: "Section" },
  { id: "type", label: "Instrument" },
] as const;

type MobileSort = (typeof MOBILE_SORT_OPTIONS)[number]["id"];

const MOBILE_SORT_IDS = MOBILE_SORT_OPTIONS.map((option) => option.id);

const STATUS_VALUES: InstrumentStatus[] = [
  "available",
  "reserved",
  "borrowed",
  "placed",
  "unavailable",
];

function InstrumentCard({
  instrument,
}: {
  instrument: InstrumentWithDisplayLocation;
}) {
  return (
    <EntityCard
      href={`/instruments/${instrument.id}`}
      title={instrument.type}
      subtitle={instrument.brand}
      topRight={
        <StatusBadge status={instrument.status} condition={instrument.condition} />
      }
      metaLeft={[{ icon: Hash, text: instrument.serialNumber }]}
      metaGrow={{ icon: MapPin, text: instrument.displayLocation }}
    />
  );
}

export function InstrumentsExplorer({
  instruments,
  action,
}: {
  instruments: InstrumentWithDisplayLocation[];
  action?: React.ReactNode;
}) {
  const [search, setSearch] = useUrlText("q");
  const [sectionFilter, setSectionFilter] = useUrlSet("section");
  const [typeFilter, setTypeFilter] = useUrlSet("type");
  const [statusFilter, setStatusFilter] = useUrlSet("status");
  const [mobileSort, setMobileSort] = useUrlOption<MobileSort>(
    "sort",
    MOBILE_SORT_IDS,
    "section",
  );
  const { rootRef, tableFits, onOverflow } = useTableFit();

  function handleReset() {
    setSearch("");
    setSectionFilter(new Set());
    setTypeFilter(new Set());
    setStatusFilter(new Set());
  }

  function handleSectionToggle(value: string) {
    const nextSections = toggleSetValue(sectionFilter, value);
    setSectionFilter(nextSections);

    const pool =
      nextSections.size > 0
        ? instruments.filter((i) => nextSections.has(i.section))
        : instruments;
    const validTypes = new Set(pool.map((i) => i.type));
    setTypeFilter((prev) => {
      const next = new Set([...prev].filter((t) => validTypes.has(t)));
      return next.size === prev.size ? prev : next;
    });
  }

  const sections = useMemo(
    () => [...new Set(instruments.map((i) => i.section))].sort(),
    [instruments],
  );
  const types = useMemo(() => {
    const pool =
      sectionFilter.size > 0
        ? instruments.filter((i) => sectionFilter.has(i.section))
        : instruments;
    return [...new Set(pool.map((i) => i.type))].sort();
  }, [instruments, sectionFilter]);
  const statusOptions = useMemo(() => STATUS_VALUES.map(getStatusLabel), []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return instruments.filter((instrument) => {
      if (sectionFilter.size > 0 && !sectionFilter.has(instrument.section)) {
        return false;
      }
      if (typeFilter.size > 0 && !typeFilter.has(instrument.type)) {
        return false;
      }
      if (!query) return true;
      const haystack = [
        instrument.section,
        instrument.type,
        instrument.brand,
        instrument.serialNumber,
        instrument.displayLocation,
        getStatusLabel(instrument.status),
        getConditionLabel(instrument.condition),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [instruments, search, sectionFilter, typeFilter]);

  const mobileFiltered = useMemo(() => {
    if (statusFilter.size === 0) return filtered;
    return filtered.filter((instrument) =>
      statusFilter.has(getStatusLabel(instrument.status)),
    );
  }, [filtered, statusFilter]);

  const mobileGroups = useMemo(() => {
    if (mobileSort !== "section") return null;
    const map = new Map<string, InstrumentWithDisplayLocation[]>();
    for (const instrument of mobileFiltered) {
      const list = map.get(instrument.section) ?? [];
      list.push(instrument);
      map.set(instrument.section, list);
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [mobileFiltered, mobileSort]);

  const mobileFlat = useMemo(() => {
    if (mobileSort === "section") return null;
    return [...mobileFiltered].sort((a, b) =>
      (a[mobileSort] ?? "").localeCompare(b[mobileSort] ?? ""),
    );
  }, [mobileFiltered, mobileSort]);

  const emptyState =
    instruments.length === 0 ? (
      <EmptyState
        title="No instruments yet"
        description="Instruments added by admin will appear here."
      />
    ) : (
      <EmptyState
        tone="search"
        title="No matching instruments"
        description="Try a different search term, or reset the filters below."
        action={
          <Button variant="outline" size="sm" onClick={handleReset}>
            Reset filters
          </Button>
        }
      />
    );

  const cardList =
    mobileFiltered.length === 0 ? (
      emptyState
    ) : mobileGroups ? (
      <div className="flex flex-col">
        {mobileGroups.map(([sectionLabel, items]) => (
          <CollapsibleGroup
            key={sectionLabel}
            label={sectionLabel}
            items={items}
            renderItem={(instrument) => (
              <InstrumentCard key={instrument.id} instrument={instrument} />
            )}
          />
        ))}
      </div>
    ) : (
      <div className="flex flex-col gap-2.5">
        {mobileFlat!.map((instrument) => (
          <InstrumentCard key={instrument.id} instrument={instrument} />
        ))}
      </div>
    );

  return (
    <div className="flex flex-col gap-4">
      <div ref={rootRef} className="hidden flex-col gap-4 lg:flex">
        <div className="flex flex-wrap items-center gap-2">
          <Input
            type="search"
            name="q"
            aria-label="Search instruments"
            autoComplete="off"
            spellCheck={false}
            placeholder="Search section, type, brand, serial number, location…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
          <FacetFilter
            label="Section"
            options={sections}
            selected={sectionFilter}
            onToggle={handleSectionToggle}
          />
          <FacetFilter
            label="Type"
            options={types}
            selected={typeFilter}
            onToggle={(value) =>
              setTypeFilter((prev) => toggleSetValue(prev, value))
            }
          />
          {action && <div className="ml-auto">{action}</div>}
        </div>

        <div className="text-xs text-muted-foreground">
          {filtered.length} of {instruments.length} instruments
        </div>

        {filtered.length === 0 ? (
          emptyState
        ) : tableFits ? (
          <DataTable
            data={filtered}
            columns={columns}
            getRowHref={(instrument) => `/instruments/${instrument.id}`}
            linkColumn="type"
            onOverflow={onOverflow}
          />
        ) : (
          cardList
        )}
      </div>

      <div className="flex flex-col gap-3 lg:hidden">
        <Input
          type="search"
          name="q"
          aria-label="Search instruments"
          autoComplete="off"
          spellCheck={false}
          placeholder="Search instruments…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="text-xs text-muted-foreground">
          {mobileFiltered.length} of {instruments.length} instruments
        </div>

        <div className="flex flex-col gap-2 sm:-mx-2 sm:flex-row sm:items-center sm:overflow-x-auto sm:px-2">
          <SegmentedControl
            options={MOBILE_SORT_OPTIONS}
            value={mobileSort}
            onChange={setMobileSort}
            className="w-full sm:w-fit sm:shrink-0"
          />
          <div className="hidden shrink-0 bg-border sm:block sm:h-5 sm:w-px" />
          <div className="grid w-full grid-cols-3 gap-2 sm:flex sm:w-fit sm:shrink-0">
            <FacetFilter
              label="Section"
              options={sections}
              selected={sectionFilter}
              onToggle={handleSectionToggle}
              className="w-full sm:w-fit"
            />
            <FacetFilter
              label="Type"
              options={types}
              selected={typeFilter}
              onToggle={(value) =>
                setTypeFilter((prev) => toggleSetValue(prev, value))
              }
              className="w-full sm:w-fit"
            />
            <FacetFilter
              label="Status"
              options={statusOptions}
              selected={statusFilter}
              onToggle={(value) =>
                setStatusFilter((prev) => toggleSetValue(prev, value))
              }
              className="w-full sm:w-fit"
            />
          </div>
        </div>

        {cardList}
      </div>
    </div>
  );
}
